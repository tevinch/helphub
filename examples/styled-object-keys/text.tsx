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
