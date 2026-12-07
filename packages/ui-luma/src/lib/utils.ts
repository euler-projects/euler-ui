import { cn as coreCn } from '@euler-ui/core/utils';

// Scope the Luma font marker to Luma components without altering host or Nova typography.
export function cn(...inputs: Parameters<typeof coreCn>): string {
  const merged = coreCn(...inputs);
  const tokens = merged ? merged.split(/\s+/).filter((token) => token && token !== 'euler-luma') : [];
  return ['euler-luma', ...tokens].join(' ');
}
