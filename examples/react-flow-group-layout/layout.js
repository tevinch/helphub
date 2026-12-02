import { Position } from '@xyflow/react';

const nodeWidth = 140;
const padding = 12;
const gap = 10;
const focusX = 270;
const focusY = 135;

const records = new Map([
  ['root', { height: 42 }],
  ['item_1', { height: 52 }],
  ['item_11', { height: 40 }],
  ['item_2', { height: 52 }],
  ['item_a', { height: 40 }],
  ['item_b', { height: 50 }],
  ['item_c', { height: 40 }],
]);

const links = [
  ['item_1', 'root'],
  ['item_11', 'root'],
  ['item_2', 'root'],
  ['root', 'item_a'],
  ['item_11', 'item_1'],
  ['item_1', 'item_b'],
  ['item_11', 'item_c'],
];

function recordNode(id, x, y) {
  return {
    id,
    data: { label: id },
    position: { x, y },
    style: { width: nodeWidth, height: records.get(id).height },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
  };
}

function arrangeGroup(id, members, x, centerY) {
  if (members.length === 0) return [];

  let y = padding;
  const children = members.map(member => {
    const child = recordNode(member, padding, y);
    y += child.style.height + gap;
    return { ...child, parentId: id };
  });
  const height = y - gap + padding;
  const group = {
    id,
    type: 'group',
    data: {},
    position: { x, y: centerY - height / 2 },
    style: { width: nodeWidth + 2 * padding, height },
    selectable: false,
    focusable: false,
  };
  return [group, ...children];
}

export function layoutAround(rootId) {
  const incoming = links.filter(([, target]) => target === rootId);
  const outgoing = links.filter(([source]) => source === rootId);

  const root = recordNode(rootId, focusX, focusY);
  const centerY = focusY + root.style.height / 2;
  const parents = arrangeGroup('group-parents', incoming.map(([source]) => source), 22, centerY);
  const children = arrangeGroup('group-children', outgoing.map(([, target]) => target), 495, centerY);

  return {
    nodes: [...parents, root, ...children],
    edges: [...incoming, ...outgoing].map(([source, target]) => ({
      id: `${source}--${target}`,
      source,
      target,
    })),
  };
}
