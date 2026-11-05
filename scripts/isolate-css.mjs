import { createHash } from 'node:crypto';
import postcss from 'postcss';
import valueParser from 'postcss-value-parser';

// Tailwind's `prefix` does not rewrite `--tw-*` properties or `@keyframes` names; isolate only private generated CSS symbols.
// Public theme tokens, Base UI geometry variables, and consumer-supplied classNames remain untouched.
export function isolateCss(css) {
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
  });
  tree.walkDecls((decl) => {
    decl.prop = names.get(decl.prop) ?? decl.prop;
    decl.value = rewriteValue(decl.value);
  });
  tree.walkRules((rule) => {
    // Scope the legacy unprefixed `.shimmer` compatibility rule shipped by shadcn 4.23 to the library prefix.
    rule.selector = rule.selector.replace(/\.shimmer(?![\w-])/g, '.euler\\:shimmer');
  });
  const output = tree.toString();
  return output.includes('components.euler')
    ? `@layer theme, base, components, utilities;\n@layer components.euler.base, components.euler.utilities, components.euler.overrides;\n${output}`
    : output;
}

export function isolateLibraryCss() {
  return {
    name: 'euler-isolate-built-css',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type === 'asset' && output.fileName.endsWith('.css')) {
          const isolated = isolateCss(String(output.source));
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
