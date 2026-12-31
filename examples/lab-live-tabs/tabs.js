const modes = new Set([
  'tab-before', 'tab-after', 'split-left', 'split-right', 'split-top', 'split-bottom'
]);

function positions(shell) {
  const rows = [];
  function visit(node, path) {
    if (!node) return;
    if (node.type === 'split-area') {
      node.children.forEach((child, index) =>
        visit(child, [...path, {axis: node.orientation, index}])
      );
      return;
    }
    node.widgets.forEach((widget, tab) => {
      rows.push({
        id: widget.id, label: widget.title.label, path: widget.context?.path ?? null,
        pane: path, tab, selected: node.currentIndex === tab
      });
    });
  }
  visit(shell.saveLayout().mainArea?.dock?.main, []);
  return rows;
}

export default {
  id: 'live-tabs:commands',
  autoStart: true,
  activate({commands, shell}) {
    const list = () => shell.mode === 'multiple-document' ? positions(shell) : [];
    commands.addCommand('live-tabs:list', {execute: list});
    commands.addCommand('live-tabs:move', {
      execute: ({id, ref, mode}) => {
        if (shell.mode !== 'multiple-document' || id === ref || !modes.has(mode)) return false;
        const widgets = new Map(Array.from(shell.widgets('main'), w => [w.id, w]));
        const source = widgets.get(id);
        const target = widgets.get(ref);
        if (!source || !target) return false;
        const before = list().map(({id, pane, tab}) => ({id, pane, tab}));
        const bar = shell.getMainAreaTabBar(source);
        if (mode.startsWith('tab-') && bar && bar === shell.getMainAreaTabBar(target)) {
          // An existing tab needs its final index, after removing the source.
          const other = bar.titles.filter(title => title !== source.title);
          const index = other.indexOf(target.title) + Number(mode === 'tab-after');
          if (index === bar.titles.indexOf(source.title)) return false;
          bar.insertTab(index, source.title);
        } else {
          shell.add(source, 'main', {ref, mode, activate: false});
        }
        const after = list().map(({id, pane, tab}) => ({id, pane, tab}));
        return JSON.stringify(before) !== JSON.stringify(after);
      }
    });
  }
};
