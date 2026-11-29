import { createHash } from 'node:crypto';
import postcss from 'postcss';
import valueParser from 'postcss-value-parser';

function ancestorSignature(node) {
  const parts = [];
  let cur = node.parent;
  while (cur && cur.type !== 'root') {
    if (cur.type === 'atrule') parts.push(`@${cur.name} ${cur.params.replace(/\s+/g, ' ').trim()}`);
    else if (cur.type === 'rule') parts.push(cur.selector.replace(/\s+/g, ' ').trim());
    cur = cur.parent;
  }
  return parts.reverse().join(' > ');
}

function ruleSignature(rule) {
  const decls = [];
  rule.each((child) => {
    if (child.type === 'decl') {
      decls.push(`${child.prop}:${child.value.replace(/\s+/g, ' ').trim()}${child.important ? '!important' : ''}`);
    } else if (child.type === 'rule' || child.type === 'atrule') {
      decls.push(child.toString().replace(/\s+/g, ' ').trim());
    }
  });
  return `${ancestorSignature(rule)} || ${rule.selector.replace(/\s+/g, ' ').trim()} { ${decls.join(';')} }`;
}

function isInLayer(node, layerPrefix) {
  let cur = node.parent;
  while (cur && cur.type !== 'root') {
    if (cur.type === 'atrule' && cur.name === 'layer') {
      const name = cur.params.trim();
      if (name === layerPrefix || name.startsWith(`${layerPrefix}.`)) return true;
    }
    cur = cur.parent;
  }
  return false;
}

function collectBaseline(cssList) {
  const properties = new Set();
  const propFallbacks = new Set();
  const themeDecls = new Set();
  const rules = new Set();
  for (const css of cssList) {
    const baseTree = postcss.parse(css);
    baseTree.walkAtRules('property', (rule) => {
      properties.add(rule.params.trim());
    });
    baseTree.walkRules((rule) => {
      if (isInLayer(rule, 'properties')) {
        const prefix = `${ancestorSignature(rule)} || ${rule.selector.replace(/\s+/g, ' ').trim()}`;
        rule.each((child) => {
          if (child.type === 'decl') {
            propFallbacks.add(`${prefix} || ${child.prop}:${child.value.replace(/\s+/g, ' ').trim()}`);
          }
        });
      } else if (isInLayer(rule, 'theme.euler')) {
        const prefix = `${ancestorSignature(rule)} || ${rule.selector.replace(/\s+/g, ' ').trim()}`;
        rule.each((child) => {
          if (child.type === 'decl') {
            themeDecls.add(`${prefix} || ${child.prop}:${child.value.replace(/\s+/g, ' ').trim()}`);
          }
        });
      } else if (isInLayer(rule, 'components.euler')) {
        rules.add(ruleSignature(rule));
      }
    });
  }
  return { properties, propFallbacks, themeDecls, rules };
}

function pruneEmptyContainers(tree) {
  let changed = true;
  while (changed) {
    changed = false;
    tree.walk((node) => {
      if ((node.type === 'rule' || (node.type === 'atrule' && node.nodes)) && node.nodes.every((c) => c.type === 'comment')) {
        node.remove();
        changed = true;
      }
    });
  }
}

function deduplicateTree(tree, baselineCssList) {
  if (!baselineCssList?.length) return;
  const baseline = collectBaseline(baselineCssList);
  tree.walkAtRules('property', (rule) => {
    if (baseline.properties.has(rule.params.trim())) rule.remove();
  });
  tree.walkRules((rule) => {
    if (isInLayer(rule, 'properties')) {
      const prefix = `${ancestorSignature(rule)} || ${rule.selector.replace(/\s+/g, ' ').trim()}`;
      rule.each((child) => {
        if (child.type === 'decl' && baseline.propFallbacks.has(`${prefix} || ${child.prop}:${child.value.replace(/\s+/g, ' ').trim()}`)) {
          child.remove();
        }
      });
    } else if (isInLayer(rule, 'theme.euler')) {
      const prefix = `${ancestorSignature(rule)} || ${rule.selector.replace(/\s+/g, ' ').trim()}`;
      rule.each((child) => {
        if (child.type === 'decl' && baseline.themeDecls.has(`${prefix} || ${child.prop}:${child.value.replace(/\s+/g, ' ').trim()}`)) {
          child.remove();
        }
      });
    } else if (isInLayer(rule, 'components.euler')) {
      if (baseline.rules.has(ruleSignature(rule))) rule.remove();
    }
  });
  pruneEmptyContainers(tree);
}

// Tailwind's `prefix` does not rewrite `--tw-*` properties or `@keyframes` names; isolate only private generated CSS symbols.
// Public theme tokens, Base UI geometry variables, and consumer-supplied classNames remain untouched.
export function isolateCss(css, { deduplicateAgainst = [] } = {}) {
  const tree = postcss.parse(css);
  const names = new Map();
  tree.walkAtRules((rule) => {
    if (rule.name === 'property' && !rule.params.startsWith('--euler-')) {
      names.set(rule.params, `--euler-${rule.params.slice(2)}`);
    }
    if (rule.name.endsWith('keyframes') && !rule.params.startsWith('euler-')) {
      names.set(rule.params, `euler-${rule.params}`);
    }
  });
  tree.walkDecls((decl) => {
    if (decl.prop.startsWith('--tw-')) names.set(decl.prop, `--euler-${decl.prop.slice(2)}`);
  });
  const rewriteValue = (value) => {
    const parsed = valueParser(value);
    parsed.walk((node) => {
      if (node.type !== 'word') return;
      if (names.has(node.value)) node.value = names.get(node.value);
      else if (node.value.startsWith('--tw-')) node.value = `--euler-${node.value.slice(2)}`;
    });
    return parsed.toString();
  };
  tree.walkAtRules((rule) => {
    if (rule.name === 'property' || rule.name.endsWith('keyframes')) rule.params = names.get(rule.params) ?? rule.params;
    // Remove duplicate statement-only layer-order declarations emitted by Tailwind/source CSS;
    // a single canonical layer-order header (with `properties` first) is prepended below.
    if (rule.name === 'layer' && !rule.nodes) rule.remove();
  });
  tree.walkDecls((decl) => {
    decl.prop = names.get(decl.prop) ?? decl.prop;
    decl.value = rewriteValue(decl.value);
  });
  tree.walkRules((rule) => {
    // Scope the legacy unprefixed `.shimmer` compatibility rule shipped by shadcn 4.23 to the library prefix.
    rule.selector = rule.selector.replace(/\.shimmer(?![\w-])/g, '.euler\\:shimmer');
  });
  deduplicateTree(tree, deduplicateAgainst);
  const output = tree.toString().trimStart();
  return output.includes('components.euler') || output.includes('theme.euler') || output.includes('@layer properties')
    ? `@layer properties, theme, base, components, utilities;\n@layer components.euler.base, components.euler.utilities, components.euler.overrides;\n${output}`
    : output;
}

export function isolateLibraryCss({ deduplicateAgainst = [] } = {}) {
  return {
    name: 'euler-isolate-built-css',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type === 'asset' && output.fileName.endsWith('.css')) {
          const isolated = isolateCss(String(output.source), { deduplicateAgainst });
          output.source = isolated.replace(
            /url\(["']?data:font\/woff2;base64,([A-Za-z0-9+/=]+)["']?\)/g,
            (_match, b64) => {
              const buffer = Buffer.from(b64, 'base64');
              const hash = createHash('sha256').update(buffer).digest('hex').slice(0, 8);
              const fileName = `assets/inter-wght-normal-${hash}.woff2`;
              this.emitFile({ type: 'asset', fileName, source: buffer });
              return `url("./${fileName}")`;
            },
          );
        }
      }
    },
  };
}
