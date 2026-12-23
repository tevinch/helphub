import { virtualColumns } from './virtual-columns.js';
import './style.css';

const items = Object.freeze(Array.from({ length: 10001 }, (_, i) => 'Sample ' + i));
const prev = document.querySelector('#prev');
const next = document.querySelector('#next');
const output = document.querySelector('output');

function card(label, index) {
  const element = document.createElement('div');
  element.textContent = label;
  element.style.setProperty('--hue', (index * 137 + 145) % 360);
  return element;
}

const list = virtualColumns(document.querySelector('#list'), items, card, ({ index, rows }) => {
  output.textContent = 'Item ' + index + ' / 10000 · Row ' + (index % rows + 1) + ' of ' + rows;
  prev.disabled = index === 0;
  next.disabled = index === items.length - 1;
});

document.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  list.goTo(document.querySelector('#target').valueAsNumber);
});
prev.onclick = () => list.goTo(list.index - 1);
next.onclick = () => list.goTo(list.index + 1);
document.querySelector('#last').onclick = () => list.goTo(items.length - 1);
