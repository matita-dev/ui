import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import React from 'react';
import { renderToString } from 'react-dom/server';

execFileSync('node', ['scripts/build.mjs'], { stdio: 'ignore' });
const ui = await import('../dist/index.js');
const h = React.createElement;

/* Every component on the server, with no window or document: it renders and React logs nothing.
   React 18 warns about a layout effect there and React 19 does not, so that check only bites on 18. CI runs both. */
const steps = [{ label: 'a' }, { label: 'b' }], items = [{ label: 'a', value: 'a' }];
const CASES = {
  Accordion: h(ui.Accordion, { defaultValue: 'a', items: [{ id: 'a', title: 'A', content: 'x' }, { id: 'b', title: 'B', content: 'y' }] }), Collapsible: h(ui.Collapsible, { trigger: 't', defaultOpen: true }, 'a'),
  Alert: h(ui.Alert, { title: 't', onDismiss() {} }, 'a'), Badge: h(ui.Badge, null, 'a'), Breadcrumb: h(ui.Breadcrumb, { items: [{ label: 'a', href: '#' }, { label: 'b' }] }),
  Calendar: h(ui.Calendar, { value: '2026-12-25', locale: 'it-IT' }), DatePicker: h(ui.DatePicker, { label: 'l', name: 'd' }), TimeSlotList: h(ui.TimeSlotList, { 'aria-label': 't', name: 't', defaultValue: '19:30', slots: [{ value: '19:30' }, { value: '20:00', disabled: true, hint: 'Full' }] }),
  NumberInput: h(ui.NumberInput, { label: 'l', name: 'n', defaultValue: 1234.5, locale: 'it-IT' }), MoneyInput: h(ui.MoneyInput, { label: 'l', currency: 'USD', locale: 'en-US', defaultValue: 12 }), FileInput: h(ui.FileInput, { label: 'l', hint: 'h', multiple: true, name: 'f' }),
  Button: h(ui.Button, { icon: 'check' }, 'a'), Callout: h(ui.Callout, { n: 1 }, 'a'), Card: h(ui.Card, { title: 't' }, 'a'), Checkbox: h(ui.Checkbox, { label: 'a', defaultChecked: true }),
  Column: h(ui.Column, null, 'a'), CornerMarks: h(ui.CornerMarks), Dialog: h(ui.Dialog, { inline: true, open: true, title: 't', onClose() {} }, 'a'), Dimension: h(ui.Dimension, null, 'a'),
  Divider: h(ui.Divider), DraftProgress: h(ui.DraftProgress), DrawingMode: h(ui.DrawingMode, { mode: 'pencil' }, 'a'), EmptyState: h(ui.EmptyState, { title: 't' }, 'a'), Frame: h(ui.Frame, null, 'a'),
  GridRails: h(ui.GridRails, null, 'a'), Hatch: h(ui.Hatch), Icon: h(ui.Icon, { name: 'check' }), IconButton: h(ui.IconButton, { icon: 'check', label: 'l' }),
  Input: h(ui.Input, { label: 'l', hint: 'h' }), Layout: h(ui.Layout, { header: 'h', sidebar: 's', footer: 'f' }, 'a'), LevelMarker: h(ui.LevelMarker), List: h(ui.List, null, h(ui.ListItem, null, 'a')),
  ListItem: h(ui.ListItem, null, 'a'), MatitaProvider: h(ui.MatitaProvider, { grid: 'dots', hand: 'sketchy' }, 'a'), Menu: h(ui.Menu, { items, open: true, trigger: h('button', null, 'm') }), Nav: h(ui.Nav, { 'aria-label': 'n', defaultValue: 'a', items: [{ id: 'a', label: 'A', href: '/a', icon: 'home' }, { id: 'b', label: 'B' }] }), NorthArrow: h(ui.NorthArrow),
  PageHeader: h(ui.PageHeader, { title: 't' }), Pagination: h(ui.Pagination, { count: 12 }), PencilMode: h(ui.PencilMode, null, 'a'), Radio: h(ui.Radio, { options: ['a', 'b'], defaultValue: 'a', 'aria-label': 'r' }),
  Row: h(ui.Row, { collapse: true, divided: true }, h('i', null, 'a'), h('i', null, 'b')), ScaleBar: h(ui.ScaleBar), Scope: h(ui.Scope, { mode: 'pencil' }, 'a'), SectionLabel: h(ui.SectionLabel, null, 'a'),
  SegmentedControl: h(ui.SegmentedControl, { options: ['a', 'b'], defaultValue: 'a', 'aria-label': 's' }), Select: h(ui.Select, { label: 'l', options: ['a', 'b'] }), Sheet: h(ui.Sheet, null, 'a'),
  SkipLink: h(ui.SkipLink), Stack: h(ui.Stack, null, 'a'), Stat: h(ui.Stat, { value: 1, label: 'a' }), Stepper: h(ui.Stepper, { steps, current: 1 }), Switch: h(ui.Switch, { label: 'a' }),
  Table: h(ui.Table, { columns: [{ key: 'a', label: 'A' }], rows: [{ id: 1, a: 1 }] }), TabPanel: h(ui.TabPanel, { tabs: 't', for: 'a' }, 'a'), Tabs: h(ui.Tabs, { items: ['a', 'b'] }), Tag: h(ui.Tag, { onRemove() {} }, 'a'),
  Textarea: h(ui.Textarea, { label: 'l', autoSize: true }), TitleBlock: h(ui.TitleBlock), Toast: h(ui.Toast, { title: 't', onClose() {} }, 'a'), ToastRegion: h(ui.ToastRegion), Tooltip: h(ui.Tooltip, { content: 'c' }, h('button', null, 'x')),
  Tweaks: h(ui.Tweaks), ViewTitle: h(ui.ViewTitle), VisuallyHidden: h(ui.VisuallyHidden, null, 'a'),
};
const NOT_COMPONENTS = ['drawAnim', 'drawingModeContext', 'useMatita', 'useToast', 'withScope', 'MODES', 'GRIDS', 'HANDS'];

test('server render: every exported component has a case here', () => {
  assert.deepEqual(Object.keys(CASES).sort(), Object.keys(ui).filter(n => !NOT_COMPONENTS.includes(n)).sort());
});

for (const [name, el] of Object.entries(CASES)) test(`server render: ${name} renders in every mode and logs nothing`, t => {
  assert.equal(typeof window, 'undefined');
  const logged = [];
  for (const k of ['error', 'warn']) t.mock.method(console, k, (...a) => logged.push(a.map(String).join(' ').split('\n')[0]));
  for (const mode of ui.MODES) assert.ok(renderToString(h(ui.MatitaProvider, { mode }, el)).length > 0);
  assert.deepEqual([...new Set(logged)], []);
});
