import type { CSSProperties } from 'styled-components';

type Checked<T> = {
  [K in keyof T]:
    K extends keyof CSSProperties ? CSSProperties[K] :
    K extends `--${string}` ? string | number :
    K extends `&${string}` | `@${string}`
      ? T[K] extends object ? Checked<T[K]> : never
      : never;
};

// The object keeps its inferred shape. Unknown keys require an impossible value.
export function style<const T extends object>(input: T & Checked<T>): T {
  return input;
}
