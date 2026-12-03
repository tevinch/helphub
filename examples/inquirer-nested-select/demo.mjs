import select from '@inquirer/select';
import { nestedSelect } from './nested-select.mjs';

const choices = [
  { label: 'Help', value: 'help' },
  { label: 'Archive', disabled: true, children: [{ label: 'Hidden', value: 'hidden' }] },
  {
    label: 'Workspace',
    children: [
      {
        label: 'Output',
        children: [
          { label: 'Preview', value: 'preview' },
          { label: 'Write Markdown', value: 'write-markdown' },
        ],
      },
      { label: 'Settings', value: 'settings' },
    ],
  },
  { label: 'About', value: 'about' },
  { label: 'Quit', value: 'quit' },
];

try {
  const selected = process.argv.includes('--flat')
    ? await select({
        message: 'Flat menu',
        choices: [{ name: 'First', value: 'first' }, { name: 'Second', value: 'second' }],
      })
    : await nestedSelect({
        title: 'Root',
        choices,
        pageSize: 4,
        loop: process.argv.includes('--loop'),
      });
  console.log(`Selected: ${selected}`);
} catch (error) {
  if (error.name !== 'ExitPromptError') throw error;
  console.error('Selection canceled');
  process.exitCode = 130;
}
