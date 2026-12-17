# Catch misspelled properties and whole variant maps in styled-components

A heading with `fontSizess: 34` can compile and keep its default size. A paragraph can silently miss its intended weight when the template interpolates a whole dictionary of variants.

Give the dictionary an explicit **interface** annotation. TypeScript then rejects the entire dictionary at a template interpolation site but accepts any single selected rule set. For ordinary static web styles, use [style.ts](./style.ts) to check the keys while TypeScript can still see their original names. The helper returns the same object.

```tsx
import { css, styled, type RuleSet } from 'styled-components';
import { style } from './style.js';

interface Weights {
  bold: RuleSet;
  medium: RuleSet;
}

export const variants: Weights = {
  bold: css`font-weight: 700;`,
  medium: css`font-weight: 500;`
};

const base = style({
  fontSize: 16,
  WebkitUserSelect: 'text',
  '--accent': 'tomato',
  '&:hover': { color: 'var(--accent)' },
  '@media (min-width: 48rem)': { fontSize: 20 }
});

export const Text = styled.p<{ $weight: keyof Weights }>`
  ${base}
  ${props => variants[props.$weight]}
`;
```

`<Text $weight="medium">Example</Text>` now gets 500. A weight outside the dictionary is a compile error. Two other mistakes now fail the type check too.

```tsx
const Wrong = styled.p`${variants}`; // The interface has no string index signature.
style({ fontSizess: 34 });          // The key is unknown.
```

The declaration `const variants: Weights = …` matters. TypeScript treats an inferred plain object differently for assignability to a string index signature. A `satisfies Weights` check keeps the original inferred type. Spreading the dictionary into a new plain object can also lose this protection.

## Applying this in an existing project

Start at each object interpolation. For example, change `${rules}` to `${style(rules)}` while you audit existing uses. Then move the check to the definition of each static object if you prefer. A variable such as `{ color: 'black', fontSizess: 34 }` still gets checked even though it has a valid key too. Keep its inferred type until the check. Widening it to `object` or using `any` can hide the offending keys.

The [styled-components API](https://styled-components.com/docs/api) supports a much wider range of interpolations. In 6.7.0, `StyledObject` has a string index signature. [Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) cannot remove it. The helper only covers calls to `style`. For dictionaries, annotate each variable with its interface. Interpolating an inferred object directly still compiles. For an enforced project-wide rule, review or lint those remaining sites.

The helper accepts keys from `CSSProperties`, custom properties with string or number values, and nested objects under `&…` and `@…` keys. Write `'& a'` for a descendant selector. Bare selector names, prop functions and rule sets inside objects fall outside this subset. The prefixes constrain the shape, while the browser still decides whether selectors and values are valid CSS.

## Run the checks

With Node.js and npm in this directory, run

```sh
npm install --ignore-scripts
npm test
```

[check.tsx](./check.tsx) compiles the two unguarded examples as controls. Its nine `@ts-expect-error` checks fail if an invalid use becomes accepted. It also renders each weight through a separate `ServerStyleSheet` and verifies the CSS for the variant, base size, vendor property, custom property, hover rule and media query. The check uses TypeScript 7.0.2, React 19.3.1, styled-components 6.7.0 and Node.js 24.22.3. It examines server-rendered output only.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
