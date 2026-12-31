export default async app => {
  const run = (name, args) => app.commands.execute(name, args);
  const list = () => run('live-tabs:list');
  const move = (id, ref, mode) => run('live-tabs:move', {id, ref, mode});
  const check = (ok, message) => {
    if (!ok) throw Error(message);
  };
  const frames = () => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  );
  const find = id => Array.from(app.shell.widgets('main')).find(w => w.id === id);
  for (const name of ['a', 'b', 'c']) {
    await run('docmanager:open', {path: name + '.txt', factory: 'Editor'});
  }
  const start = JSON.parse(JSON.stringify(await list()));
  check(start.map(x => x.path).join() === 'a.txt,b.txt,c.txt', 'Use a clean workspace');
  const [a, b, c] = start;
  const widget = find(a.id);
  await Promise.all([a,b,c].map(item => find(item.id).context.ready));
  const model = widget.context.model;
  const initial = model.toString();
  check(initial === 'original a', 'Test fixture missing');
  app.shell.activateById(a.id);
  await frames();
  const view = widget.content.editor.editor;
  view.dispatch({changes: {from: 0, to: view.state.doc.length, insert: 'unsaved draft'}});
  await frames();
  check(model.dirty && model.toString() === 'unsaved draft', 'Editor not dirty at start ' + model.dirty + ' ' + model.toString());
  const checkState = () => {
    check(find(a.id) === widget && !widget.isDisposed, 'Source recreated');
    check(view.state.doc.toString() === 'unsaved draft', 'Editor content lost');
    check(widget.context.model === model && model.dirty &&
          model.toString() === 'unsaved draft', 'Lost unsaved changes ' + model.dirty + ' ' + model.toString());
    check(find(b.id).context.model.toString() === 'original b', 'Target changed');
    check(find(c.id).context.model.toString() === 'original c', 'Third file changed');
  };
  const order = async expected => {
    const rows = await list();
    check(rows.map(x => x.path[0]).join('') === expected, 'Unexpected tab order');
    check(rows.every((x,i) => x.pane.length === 0 && x.tab === i), 'Expected one pane');
    const bar = app.shell.getMainAreaTabBar(widget);
    check(bar.titles.map(t => t.owner.context.path[0]).join('') === expected, 'Bar order');
    checkState();
  };
  const results = [];
  for (let repeat = 0; repeat < 2; repeat++) {
    check(await move(a.id, b.id, 'tab-after'), 'Tab did not move');
    await order('bac');
    check(!await move(a.id, b.id, 'tab-after'), 'Already adjacent');
    check(await move(a.id, b.id, 'tab-before'), 'Tab did not return');
    await order('abc');
    app.shell.activateById(b.id);
    for (const side of ['right', 'top', 'left', 'bottom']) {
      check(await move(a.id, b.id, 'split-' + side), 'Split failed');
      await frames();
      const rows = await list();
      const source = rows.find(row => row.id === a.id);
      const target = rows.find(row => row.id === b.id);
      const horizontal = side === 'right' || side === 'left';
      const expectedIndex = Number(side === 'right' || side === 'bottom');
      check(source.pane[0].axis === (horizontal ? 'horizontal' : 'vertical'), 'Wrong axis');
      check(source.pane[0].index === expectedIndex && target.pane[0].index !== expectedIndex, 'Position');
      const pos = widget.node.getBoundingClientRect();
      const ref = find(b.id).node.getBoundingClientRect();
      check(pos.width && pos.height && ref.width && ref.height, 'Hidden editor');
      const where = {right: pos.left >= ref.right, top: pos.bottom <= ref.top,
                     left: pos.right <= ref.left, bottom: pos.top >= ref.bottom};
      check(where[side], 'Rendered position differs from layout for ' + side);
      results.push(side);
      checkState();
    }
    check(await move(a.id, b.id, 'tab-after'), 'Cross-pane tab move');
    await order('bac');
    check(await move(a.id, b.id, 'split-right'), 'Split');
    check(await move(a.id, b.id, 'tab-before'), 'Cross-pane return');
    await order('abc');
    for (const [id, ref, mode] of [
      [a.id, a.id, 'tab-after'], [a.id, 'absent', 'tab-before'],
      ['absent', b.id, 'split-right'], [a.id, b.id, 'other']
    ]) check(!await move(id, ref, mode), 'Invalid move accepted');
    await order('abc');
  }
  app.shell.mode = 'single-document';
  check(!await move(a.id, b.id, 'split-left'), 'Single-document mode');
  check((await list()).length === 0, 'Stale layout in single-document mode');
  app.shell.mode = 'multiple-document';
  checkState();
  return {splits: results, unsaved: model.toString()};
}
