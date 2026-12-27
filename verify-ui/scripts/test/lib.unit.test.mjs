import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  appWidth, artboardName, escapeHtml, findItem, flattenTree, padRect, parseArtboardArgs,
  parseBounds, parseCompareArgs, parseHierarchy, parseRect, screenSize,
} from '../lib.mjs';

describe('measure-artboard', () => {
  test('defaults to a 390 × 844 phone artboard at 2x', () => {
    assert.deepEqual(parseArtboardArgs(['a.dc.html', 'out']), {
      positional: ['a.dc.html', 'out'],
      options: { width: 390, height: 844, scale: 2 },
    });
  });

  test('options may come before the paths and override only what they name', () => {
    assert.deepEqual(parseArtboardArgs(['--width', '1440', 'a.dc.html', '--scale', '4', 'out']), {
      positional: ['a.dc.html', 'out'],
      options: { width: 1440, height: 844, scale: 4 },
    });
  });

  for (const [file, name] of [
    ['/x/AC1-LienHe.dc.html', 'AC1-LienHe'],
    ['/x/home.html', 'home'],
    ['/x/v1.html.dc.html', 'v1.html'],
  ]) {
    test(`names the output of ${file} «${name}»`, () => assert.equal(artboardName(file), name));
  }
});

describe('measure-app', () => {
  for (const [bounds, rect] of [
    ['[16,96][374,138]', { x: 16, y: 96, w: 358, h: 42 }],
    ['[0.5,1.5][10.5,21.5]', { x: 0.5, y: 1.5, w: 10, h: 20 }],
    ['[-20,-4][10,6]', { x: -20, y: -4, w: 30, h: 10 }],
    ['', null],
    [undefined, null],
    ['16,96,374,138', null],
  ]) {
    test(`reads bounds ${JSON.stringify(bounds)}`, () => assert.deepEqual(parseBounds(bounds), rect));
  }

  test('skips the notices Maestro prints before the JSON', () => {
    assert.deepEqual(parseHierarchy('Running on iPhone\n\n{"children":[]}'), { children: [] });
  });

  const node = (attributes, children = [], extra = {}) => ({ attributes, children, ...extra });

  test('drops nameless and zero-size nodes but keeps their children', () => {
    const tree = node({ bounds: '[0,0][390,844]' }, [
      node({ bounds: '[0,0][0,0]', 'resource-id': 'empty' }, [
        node({ bounds: '[0,50][390,100]', 'resource-id': 'home-header' }),
      ]),
      node({ text: 'no bounds' }),
    ]);
    assert.deepEqual(flattenTree(tree).map(({ id, depth }) => ({ id, depth })), [{ id: 'home-header', depth: 2 }]);
  });

  test('takes the text from the first filled attribute and collapses whitespace', () => {
    const bounds = '[0,0][10,10]';
    const tree = node({}, [
      node({ bounds, accessibilityText: 'Label', text: 'Text' }),
      node({ bounds, accessibilityText: '', text: ' Two\n  lines ' }),
      node({ bounds, title: 'Title', value: 'Value' }),
      node({ bounds, value: 'Value' }),
    ]);
    assert.deepEqual(flattenTree(tree).map((i) => i.text), ['Label', 'Two lines', 'Title', 'Value']);
  });

  test('keeps the whole text, so a difference near the end of a long one still shows', () => {
    const text = `${'Thợ sẽ gọi lại cho bạn '.repeat(6)}trong 30 phút`;
    const [item] = flattenTree(node({ bounds: '[0,0][10,10]', text }));
    assert.equal(item.text, text);
  });

  test('is enabled unless the node says otherwise, and selected only when it says so', () => {
    const attributes = { bounds: '[0,0][10,10]', text: 'Tab' };
    const items = flattenTree(node({}, [node(attributes), node(attributes, [], { enabled: false, selected: true })]));
    assert.deepEqual(items.map(({ enabled, selected }) => ({ enabled, selected })), [
      { enabled: true, selected: false },
      { enabled: false, selected: true },
    ]);
  });

  test('finds the screen size below roots that have no size', () => {
    const tree = node({}, [node({ bounds: '[0,0][0,0]' }), node({}, [node({ bounds: '[0,0][402,874]' })])]);
    assert.deepEqual(screenSize(tree), { w: 402, h: 874 });
    assert.equal(screenSize(node({})), null);
  });
});

describe('crop-compare: arguments', () => {
  const valid = { ref: 'r.png', 'ref-find': 'x', app: 'a.png', 'app-find': 'y', out: 'o.png' };
  const argv = (options) => Object.entries(options).flatMap(([k, v]) => [`--${k}`, v]);

  test('accepts a rect in place of a search on either side', () => {
    const { 'ref-find': _r, 'app-find': _a, ...rest } = valid;
    const options = { ...rest, 'ref-rect': '0,0,1,1', 'app-rect': '0,0,1,1' };
    assert.deepEqual(parseCompareArgs(argv(options)), options);
  });

  for (const [missing, message] of [
    ['ref', /--ref$/], ['app', /--app$/], ['out', /--out$/],
    ['ref-find', /--ref-rect hoặc --ref-find/], ['app-find', /--app-rect hoặc --app-find/],
  ]) {
    test(`names the missing --${missing}`, () => {
      const { [missing]: _, ...rest } = valid;
      assert.throws(() => parseCompareArgs(argv(rest)), message);
    });
  }

  test('rejects a stray argument', () => {
    assert.throws(() => parseCompareArgs(['ref', 'r.png']), /Tham số lạ: ref/);
  });

  test('reads a rect, including a negative or fractional origin', () => {
    assert.deepEqual(parseRect('-4,96.5,358,42', '--ref-rect'), { x: -4, y: 96.5, w: 358, h: 42 });
  });

  for (const value of ['1,2,3', '1,2,3,4,5', '1,2,a,4', '1,2,0,4', '1,2,3,-1', undefined]) {
    test(`rejects the rect ${value}`, () => assert.throws(() => parseRect(value, '--app-rect'), /--app-rect/));
  }

  test('padding grows the rect on all four sides', () => {
    assert.deepEqual(padRect({ x: 16, y: 96, w: 358, h: 42 }, 8), { x: 8, y: 88, w: 374, h: 58 });
  });

  test('--app-width-pt wins over the measured screen; neither is an error', () => {
    const rects = { screen: { w: 402 } };
    assert.equal(appWidth({ 'app-width-pt': '390' }, rects), 390);
    assert.equal(appWidth({}, rects), 402);
    assert.throws(() => appWidth({}, null), /--app-width-pt/);
  });

  test('escapes markup in the label', () => {
    assert.equal(escapeHtml('<b> & "x"'), '&lt;b&gt; &amp; &quot;x&quot;');
  });
});

describe('crop-compare: finding a section', () => {
  const app = [
    { n: 1, id: 'orders-list', text: 'Đơn hàng của tôi' },
    { n: 2, id: 'orders-row', text: 'Sửa ống nước' },
    { n: 3, id: 'orders-row', text: 'Sơn nhà' },
    { n: 4, id: null, text: 'Đơn hàng' },
  ];
  const canvas = [
    { id: 1, path: 'header', role: null, label: null, text: 'Liên hệ' },
    { id: 12, path: 'main > section.card', role: 'status', label: 'Đang tải', text: '' },
    { id: 2, path: 'main', role: null, label: null, text: 'Gọi 12' },
  ];

  for (const [name, items, query, index] of [
    ['a testID', app, 'id:orders-row', 1],
    ['the nth match', app, 'id:orders-row#2', 2],
    ['a canvas item number, not a prefix of it', canvas, 'id:1', 0],
    ['an exact text before an earlier partial one', app, 'đơn hàng', 3],
    ['the partial match when asked for the second', app, 'đơn hàng#2', 0],
    ['text in any letter case', app, 'SƠN NHÀ', 2],
    ['part of a testID without the id: prefix', app, 'orders-l', 0],
    ['a path', canvas, 'section.card', 1],
    ['a role', canvas, 'status', 1],
    ['an accessible label', canvas, 'đang tải', 1],
    ['text rather than a numeric canvas id', canvas, '12', 2],
  ]) {
    test(`finds ${name}`, () => assert.equal(findItem(items, query), items[index]));
  }

  test('finds the block itself, not the wrapper whose long text contains it', () => {
    const intro = 'Thợ sẽ gọi lại cho bạn '.repeat(6);
    const items = [{ id: 1, path: 'main', text: `${intro}Gọi ngay 0900` }, { id: 2, path: 'main > a', text: 'Gọi ngay 0900' }];
    assert.equal(findItem(items, 'gọi ngay'), items[1]);
  });

  test('finds a long text given in full', () => {
    const text = `${'Thợ sẽ gọi lại cho bạn '.repeat(6)}trong 30 phút`;
    const items = [{ id: 1, text: 'Liên hệ' }, { id: 2, text }];
    assert.equal(findItem(items, text), items[1]);
  });

  for (const query of ['id:orders', 'id:orders-row#3', 'không có']) {
    test(`finds nothing for «${query}»`, () => assert.equal(findItem(app, query), undefined));
  }
});
