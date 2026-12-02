import '@ui5/webcomponents/dist/Assets.js';
import '@ui5/webcomponents/dist/Toolbar.js';
import '@ui5/webcomponents/dist/ToolbarButton.js';
import { setTheme } from '@ui5/webcomponents-base/dist/config/Theme.js';
import '@ui5/webcomponents-base/dist/FontFace.css';
import './footer.css';
import './demo.css';

const theme = document.querySelector('#theme');
const status = document.querySelector('output');
const actionCounts = new Map();

theme.addEventListener('change', () => setTheme(theme.value));

for (const action of document.querySelectorAll('ui5-toolbar-button')) {
  action.addEventListener('click', () => {
    const name = action.text;
    const count = (actionCounts.get(name) || 0) + 1;
    actionCounts.set(name, count);
    status.textContent = `${name} selected (${count}).`;
  });
}
