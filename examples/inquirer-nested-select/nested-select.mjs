import {
  createPrompt,
  isDownKey,
  isEnterKey,
  isUpKey,
  makeTheme,
  useKeypress,
  usePagination,
  usePrefix,
  useState,
} from '@inquirer/core';

const selectLevel = createPrompt((config, done) => {
  const { title, choices, initialIndex, parent, pageSize, loop } = config;
  const [active, setActive] = useState(initialIndex);
  const prefix = usePrefix({});
  const { keybindings } = makeTheme();
  const selected = choices[active];

  useKeypress((key, readline) => {
    readline.clearLine(0);

    if (isUpKey(key, keybindings) || isDownKey(key, keybindings)) {
      const amount = isUpKey(key, keybindings) ? -1 : 1;
      const next = active + amount;
      const last = choices.length - 1;
      setActive(loop
        ? (next + choices.length) % choices.length
        : Math.min(last, Math.max(0, next)));
      return;
    }

    const plainArrow = !key.ctrl && !key.meta && !key.shift;
    if (plainArrow && key.name === 'left' && parent) {
      done({ action: 'back' });
      return;
    }

    const opensFolder = plainArrow && key.name === 'right' && selected.children;
    if (!selected.disabled && (isEnterKey(key) || opensFolder)) {
      done({ action: 'choose', index: active });
    }
  });

  const page = usePagination({
    items: choices,
    active,
    pageSize,
    loop,
    renderItem({ item, isActive }) {
      const folder = item.children ? ' ›' : '';
      const disabled = item.disabled ? ' (disabled)' : '';
      return `${isActive ? '>' : ' '} ${item.label}${disabled}${folder}`;
    },
  });

  return [`${prefix} ${title}\n${page}`, '↑/↓ Move   → Open folder   ← Parent   Enter Select'];
});

/**
 * @template Value
 * @typedef {{label: string, disabled?: boolean} &
 *   ({value: Value, children?: never} | {children: Choice<Value>[], value?: never})} Choice
 */

/**
 * @template Value
 * @param {{title: string, choices: Choice<Value>[], pageSize?: number, loop?: boolean}} config
 * @param {Parameters<typeof selectLevel>[1]} [context]
 * @returns {Promise<Value>}
 */
export async function nestedSelect({ title, choices, pageSize = 7, loop = true }, context) {
  const levels = [{ title, choices, active: 0 }];
  for (;;) {
    const level = levels.at(-1);
    if (level.choices.length === 0) {
      throw new RangeError(`Menu "${level.title}" has no choices`);
    }
    const result = await selectLevel({
      title: level.title,
      choices: level.choices,
      initialIndex: level.active,
      parent: levels.length > 1,
      pageSize,
      loop,
    }, { ...context, clearPromptOnDone: true });

    if (result.action === 'back') {
      levels.pop();
      continue;
    }

    level.active = result.index;
    const choice = level.choices[result.index];
    if (!choice.children) {
      return choice.value;
    }

    levels.push({ title: choice.label, choices: choice.children, active: 0 });
  }
}
