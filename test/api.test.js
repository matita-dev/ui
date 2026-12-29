import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

execFileSync('node', ['scripts/build.mjs'], { stdio: 'ignore' });
const ui = await import('../dist/index.js');

/* The public surface: nothing ships by accident. */
const PUBLIC = ['Accordion', 'Calendar', 'DatePicker', 'TimeSlotList', 'NumberInput', 'MoneyInput', 'FileInput', 'Collapsible', 'Alert', 'Badge', 'Breadcrumb', 'Button', 'Callout', 'Card', 'Checkbox', 'CornerMarks', 'Dialog', 'Dimension', 'EmptyState', 'Divider', 'DraftProgress', 'DrawingMode', 'Frame',
  'GRIDS', 'GridRails', 'HANDS', 'Hatch', 'Icon', 'IconButton', 'Input', 'LevelMarker', 'List', 'ListItem', 'MODES', 'MatitaProvider', 'Menu', 'Nav', 'ToastRegion', 'useToast', 'NorthArrow', 'PageHeader', 'Pagination', 'PencilMode', 'Radio',
  'ScaleBar', 'Scope', 'Sheet', 'Select', 'SectionLabel', 'SegmentedControl', 'SkipLink', 'Stat', 'VisuallyHidden', 'Stepper', 'Switch', 'Table', 'TabPanel', 'Tabs', 'Tag', 'Textarea', 'TitleBlock', 'Toast', 'Tooltip', 'Tweaks', 'ViewTitle',
  'drawAnim', 'drawingModeContext', 'useMatita', 'withScope', 'Column', 'Layout', 'Row', 'Stack'];

test('the package exports exactly the public list', () => {
  assert.deepEqual(Object.keys(ui).sort(), [...PUBLIC].sort());
});

test('index.d.ts ships and declares every exported name', async () => {
  const { readFileSync } = await import('node:fs');
  const d = readFileSync('dist/index.d.ts', 'utf8');
  for (const n of PUBLIC) assert.match(d, new RegExp(`export (const|function) ${n}[:(<]`), n);
});

test('every component takes className on its root', () => {
  const h = React.createElement;
  const cases = {
    Button: h(ui.Button, { className: 'cx' }, 'a'), Badge: h(ui.Badge, { className: 'cx' }, 'a'), Tag: h(ui.Tag, { className: 'cx' }, 'a'), Card: h(ui.Card, { className: 'cx', title: 't' }),
    IconButton: h(ui.IconButton, { className: 'cx', icon: 'check', label: 'l' }), Input: h(ui.Input, { className: 'cx' }), Select: h(ui.Select, { className: 'cx', options: ['a'] }),
    Checkbox: h(ui.Checkbox, { className: 'cx' }), Radio: h(ui.Radio, { className: 'cx', options: ['a'] }), Switch: h(ui.Switch, { className: 'cx' }),
    Tabs: h(ui.Tabs, { className: 'cx', items: ['a'] }), TabPanel: h(ui.TabPanel, { className: 'cx', tabs: 't', for: 'a' }), Breadcrumb: h(ui.Breadcrumb, { className: 'cx', items: [{ label: 'a' }] }), Pagination: h(ui.Pagination, { className: 'cx', count: 3 }),
    Stepper: h(ui.Stepper, { className: 'cx', steps: [{ label: 'a' }] }), Menu: h(ui.Menu, { className: 'cx', items: [{ label: 'a' }] }), Nav: h(ui.Nav, { className: 'cx', 'aria-label': 'n', items: [{ label: 'a' }] }), ToastRegion: h(ui.ToastRegion, { className: 'cx' }),
    Collapsible: h(ui.Collapsible, { className: 'cx', trigger: 't' }, 'c'), Accordion: h(ui.Accordion, { className: 'cx', items: [{ title: 't', content: 'c' }] }),
    Table: h(ui.Table, { className: 'cx', columns: [{ key: 'a' }], rows: [{ a: 1 }] }), Dialog: h(ui.Dialog, { className: 'cx', inline: true, title: 't' }), Toast: h(ui.Toast, { className: 'cx' }),
    Tooltip: h(ui.Tooltip, { className: 'cx', content: 'c' }, 'x'), Frame: h(ui.Frame, { className: 'cx' }), GridRails: h(ui.GridRails, { className: 'cx' }), Hatch: h(ui.Hatch, { className: 'cx' }),
    SectionLabel: h(ui.SectionLabel, { className: 'cx' }, 'a'), Dimension: h(ui.Dimension, { className: 'cx' }), Callout: h(ui.Callout, { className: 'cx', n: 1 }), Divider: h(ui.Divider, { className: 'cx' }),
    Sheet: h(ui.Sheet, { className: 'cx' }), TitleBlock: h(ui.TitleBlock, { className: 'cx' }), ViewTitle: h(ui.ViewTitle, { className: 'cx' }), ScaleBar: h(ui.ScaleBar, { className: 'cx' }),
    NorthArrow: h(ui.NorthArrow, { className: 'cx' }), LevelMarker: h(ui.LevelMarker, { className: 'cx' }), DraftProgress: h(ui.DraftProgress, { className: 'cx' }),
    Calendar: h(ui.Calendar, { className: 'cx' }), DatePicker: h(ui.DatePicker, { className: 'cx' }), TimeSlotList: h(ui.TimeSlotList, { className: 'cx', slots: [{ value: '19:30' }] }),
    NumberInput: h(ui.NumberInput, { className: 'cx' }), MoneyInput: h(ui.MoneyInput, { className: 'cx' }), FileInput: h(ui.FileInput, { className: 'cx' }),
    Icon: h(ui.Icon, { className: 'cx', name: 'check' }),
    Stack: h(ui.Stack, { className: 'cx' }), Row: h(ui.Row, { className: 'cx' }), Column: h(ui.Column, { className: 'cx' }), Layout: h(ui.Layout, { className: 'cx' }), SkipLink: h(ui.SkipLink, { className: 'cx' }), Stat: h(ui.Stat, { className: 'cx', value: 1, label: 'a' }), EmptyState: h(ui.EmptyState, { className: 'cx', title: 't' }), Textarea: h(ui.Textarea, { className: 'cx' }), Alert: h(ui.Alert, { className: 'cx', title: 't' }), PageHeader: h(ui.PageHeader, { className: 'cx', title: 't' }), SegmentedControl: h(ui.SegmentedControl, { className: 'cx', options: ['a'] }), List: h(ui.List, { className: 'cx' }), ListItem: h(ui.ListItem, { className: 'cx' }, 'a'), VisuallyHidden: h(ui.VisuallyHidden, { className: 'cx' }, 'a'),
  };
  for (const [name, el] of Object.entries(cases)) {
    const html = renderToStaticMarkup(el);
    assert.match(html, /class="[^"]*\bcx\b/, name);
  }
});

test('components forward refs', () => {
  const FORWARD_REF = Symbol.for('react.forward_ref');
  for (const n of ['Button', 'IconButton', 'Badge', 'Tag', 'Card', 'Icon', 'Input', 'Select', 'Checkbox', 'Radio', 'Switch', 'Tabs', 'TabPanel', 'Breadcrumb', 'Pagination', 'Stepper', 'Menu', 'Nav', 'ToastRegion', 'Collapsible', 'Accordion', 'Calendar', 'DatePicker', 'TimeSlotList', 'NumberInput', 'MoneyInput', 'FileInput',
    'Table', 'Dialog', 'Toast', 'Tooltip', 'Frame', 'GridRails', 'Hatch', 'SectionLabel', 'Dimension', 'Callout', 'Divider', 'Sheet', 'TitleBlock', 'ViewTitle', 'ScaleBar', 'NorthArrow', 'LevelMarker', 'DraftProgress', 'Stack', 'Row', 'Column', 'Layout', 'SkipLink', 'Stat', 'List', 'ListItem', 'EmptyState', 'PageHeader', 'SegmentedControl', 'VisuallyHidden', 'Textarea', 'Alert'])
    assert.equal(ui[n].$$typeof, FORWARD_REF, n); // withScope wraps each one in a forwardRef
});

test('responsive: widths use min(), long rows wrap or scroll, Stepper and touch sizes come from CSS', async () => {
  const { readFileSync } = await import('node:fs');
  const h = React.createElement, html = el => renderToStaticMarkup(el);
  assert.match(html(h(ui.Toast, {}, 'x')), /width:min\(360px,100%\)/);
  assert.match(html(h(ui.Dialog, { inline: true, title: 't' })), /width:min\(480px,100%\)/);
  assert.match(html(h(ui.Dialog, { inline: true, title: 't', width: '30rem' })), /width:30rem/);
  assert.match(html(h(ui.Menu, { items: [{ label: 'long' }] })), /min-height:var\(--m-hit-row,34px\)/);
  assert.match(html(h(ui.Pagination, { count: 9 })), /flex-wrap:wrap/);
  assert.match(html(h(ui.Tabs, { items: ['a', 'b'] })), /overflow-x:auto/);
  assert.match(html(h(ui.Table, { columns: [{ key: 'a' }], rows: [{ a: 1 }] })), /^<div class="m-table-scroll"><table/);
  const tbl = html(h(ui.Table, { minWidth: 640, columns: [{ key: 'a', minWidth: 180 }], rows: [{ a: 1 }] }));
  assert.ok(tbl.includes('min-width:640px') && tbl.includes('min-width:180px') && tbl.includes('overflow-wrap:normal'), 'table keeps whole words, takes minWidth');
  assert.match(html(h(ui.Stepper, { steps: [{ label: 'a' }] })), /^<div class="m-stepper/);
  assert.match(html(h(ui.Frame, {}, 'x')), /padding:clamp\(/);
  const css = readFileSync('dist/ui.css', 'utf8');
  assert.ok(css.includes('@container (max-width: 30rem)') && css.includes('.m-stepper { container-type: inline-size; }'));
  assert.ok(css.includes('@media (pointer: coarse) { .m-root { --m-hit: 44px;'));
  assert.ok(css.includes('overflow-wrap:anywhere'));
});

test('Stepper: vertical puts a line between the markers', () => {
  const html = renderToStaticMarkup(React.createElement(ui.Stepper, { orientation: 'vertical', current: 1, steps: [{ label: 'a' }, { label: 'b' }, { label: 'c' }] }));
  assert.equal((html.match(/data-pencil="v-flow"/g) || []).length, 2);
  assert.ok(!html.includes('h-flow'));
});

test('Stack and Row: gap steps, drawn dividers, wrapping', () => {
  const h = React.createElement, html = el => renderToStaticMarkup(el);
  const kids = [h('i', { key: 'a' }), false, h('i', { key: 'b' }), h('i', { key: 'c' })];
  const count = (s, re) => (s.match(re) || []).length;
  assert.match(html(h(ui.Stack, {}, kids)), /gap:var\(--space-5\)/);
  assert.match(html(h(ui.Stack, { gap: '3rem' }, kids)), /gap:3rem/);
  assert.equal(count(html(h(ui.Stack, { divided: true }, kids)), /data-pencil="h-flow"/g), 2);
  assert.match(html(h(ui.Row, {}, kids)), /flex-wrap:wrap/);
  const divided = html(h(ui.Row, { divided: true }, kids));
  assert.match(divided, /flex-wrap:nowrap/);
  assert.equal(count(divided, /data-pencil="v-flow"/g), 2);
  assert.ok(!divided.includes('h-flow'));
  const collapsing = html(h(ui.Row, { divided: true, collapse: true }, kids));
  assert.match(collapsing, /class="m-row m-row-collapse"/);
  assert.equal(count(collapsing, /class="m-rule-h"/g), 2);
});

test('Column: spans count the gap, minWidth never exceeds the row', () => {
  const h = React.createElement, html = el => renderToStaticMarkup(el);
  assert.ok(html(h(ui.Column, { span: 4 })).includes('0 1 calc((100% + var(--m-gap, 0px)) * 4 / 12 - var(--m-gap, 0px))'));
  assert.ok(html(h(ui.Column, { width: 200 })).includes('0 1 200px'));
  assert.ok(html(h(ui.Column, { minWidth: 220 })).includes('min-width:min(220px, 100%)'));
});

test('Layout: landmarks, sidebar side, only the lines it needs', () => {
  const h = React.createElement, html = el => renderToStaticMarkup(el);
  const full = html(h(ui.Layout, { header: 'H', sidebar: 'S', footer: 'F', sidebarLabel: 'Docs' }, 'C'));
  for (const tag of ['<header', '<aside', '<main', '<footer']) assert.ok(full.includes(tag), tag);
  assert.match(full, /aria-label="Docs"/);
  assert.ok(full.indexOf('<aside') < full.indexOf('<main'));
  const right = html(h(ui.Layout, { sidebar: 'S', sidebarSide: 'right', contentAs: 'div' }, 'C'));
  assert.ok(!right.includes('<main') && right.indexOf('m-layout-content') < right.indexOf('<aside'));
  assert.ok(!html(h(ui.Layout, {}, 'C')).includes('data-pencil'));
  assert.ok(!html(h(ui.Layout, { header: 'H', sidebar: 'S', divided: false }, 'C')).includes('data-pencil'));
});

test('Stack: orientation, reverse, wrap, spread justify', () => {
  const h = React.createElement, html = el => renderToStaticMarkup(el);
  const kids = [h('i', { key: 'a' }), h('i', { key: 'b' })];
  assert.match(html(h(ui.Stack, {}, kids)), /flex-direction:column;flex-wrap:nowrap/);
  assert.match(html(h(ui.Stack, { orientation: 'horizontal', reverse: true, wrap: true }, kids)), /flex-direction:row-reverse;flex-wrap:wrap/);
  assert.match(html(h(ui.Stack, { justify: 'evenly' }, kids)), /justify-content:space-evenly/);
  const across = html(h(ui.Stack, { orientation: 'horizontal', divided: true }, kids));
  assert.ok(across.includes('v-flow') && !across.includes('h-flow'));
  assert.match(html(h(ui.Row, { reverse: true }, kids)), /flex-direction:row-reverse/);
});

test('SSR: the new components render to markup on the server without a DOM', () => {
  const h = React.createElement, html = el => renderToStaticMarkup(el);
  const out = html(h('div', null,
    h(ui.SkipLink), h(ui.VisuallyHidden, null, 'v'), h(ui.Stat, { value: 1, label: 'l', trend: 'up', delta: '+1' }),
    h(ui.List, { divided: true }, h(ui.ListItem, null, 'a'), h(ui.ListItem, { href: '/x' }, 'b')), h(ui.EmptyState, { title: 't', live: true }), h(ui.PageHeader, { title: 'p', eyebrow: 'e' }),
    h(ui.SegmentedControl, { options: ['a', 'b'], 'aria-label': 'x' }), h(ui.Tabs, { id: 'k', items: ['a'] }), h(ui.TabPanel, { tabs: 'k', for: 'a', active: true }, 'p'),
    h(ui.Textarea, { label: 'T', maxLength: 9, autoSize: true, error: 'e' }), h(ui.Alert, { variant: 'error', title: 'a', onDismiss() {} }), h(ui.Checkbox, { label: 'c', name: 'n', defaultChecked: true }), h(ui.Radio, { options: ['a'], defaultValue: 'a', name: 'r' })));
  for (const part of ['class="m-skip"', '<dl', 'role="status"', '<h1', 'role="radiogroup"', 'id="k-tab-a"', 'role="tabpanel"', 'aria-labelledby=', '<input type="hidden" name="n"', '<ul', 'href="/x"', '<textarea', '0/9', 'role="alert"'])
    assert.ok(out.includes(part), part);
});
