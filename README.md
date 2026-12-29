# Matita UI

Pencil-style React components. Text and behavior stay crisp and accessible; borders, fills and checks are drawn by code, so the same component looks the same every time. 60 components, three modes (ink, pencil, blueprint), responsive from 320px up.

Part of [Matita](https://matita.dev), next to [`@matita/icons`](https://github.com/matita-dev/icons).

## Install

```sh
npm i @matita/ui @matita/icons react
```

React 18 or newer. The package ships its own TypeScript types.

## Use

Import the stylesheet once, and wrap the app in `MatitaProvider`:

```jsx
import '@matita/ui/ui.css';
import { MatitaProvider, Button, Card, Input, Tabs } from '@matita/ui';

export default function App() {
  return (
    <MatitaProvider mode="pencil">
      <Card>
        <Input label="Email" placeholder="you@example.com" />
        <Button>Save</Button>
      </Card>
    </MatitaProvider>
  );
}
```

### Modes

`ink` (clean lines), `pencil` (loose pencil linework) and `blueprint`. Set the mode on the provider, change it later with `useMatita().set({ mode })`, or give a single component its own `mode` prop. `grid`, `hand`, `roughness` and `lineWeight` tune the drawing the same way. `<Tweaks />` is a ready-made control bar for them.

```jsx
const { mode, set } = useMatita();
<Button onClick={() => set({ mode: 'blueprint' })}>Blueprint</Button>
<Card mode="pencil">Always pencil</Card>
```

## Components

- **Core:** Button, IconButton, Badge, Tag, Card, Icon, Divider, PageHeader
- **Forms:** Input, Textarea, Select, NumberInput, MoneyInput, FileInput, Checkbox, Radio, Switch, SegmentedControl, Calendar, DatePicker, TimeSlotList
- **Navigation:** Nav, Tabs, TabPanel, Breadcrumb, Pagination, Menu, Stepper
- **Disclosure:** Collapsible, Accordion
- **Data and feedback:** Table, Stat, List, ListItem, EmptyState, Alert, Dialog, Toast, ToastRegion (with `useToast`), Tooltip
- **Accessibility:** SkipLink, VisuallyHidden
- **Layout:** Layout, Stack, Row, Column
- **Drafting:** Frame, GridRails, CornerMarks, Hatch, SectionLabel, Dimension, Callout, Sheet, TitleBlock, ViewTitle, ScaleBar, NorthArrow, LevelMarker, DraftProgress

Every component takes `className`, `style` and `mode`, and forwards its `ref` to the root element (`Input`, `Textarea`, `Select`, `NumberInput`, `MoneyInput` and `FileInput` give it to the field itself).

## Layout

```jsx
<Layout header={<Logo />} sidebar={<Nav aria-label="Main" items={pages} value={page} />}>
  <Row collapse>
    <Column span={8}><Card title="Plan" /></Column>
    <Column span={4}>
      <Stack divided>
        <p>Scale 1:50</p>
        <p>Sheet A-01</p>
      </Stack>
    </Column>
  </Row>
</Layout>
```

`gap` takes a step of the spacing scale (0 to 11) or a CSS length. `divided` draws a line between children, by hand in pencil mode. `Stack` also takes `orientation="horizontal"`, `reverse` and `wrap`.

## Navigation

```jsx
<Nav aria-label="Main" value="plans" items={[
  { id: 'plans', label: 'Plans', icon: 'home', href: '/plans' },
  { id: 'notes', label: 'Notes', icon: 'pencil', href: '/notes', badge: 4 },
]} renderLink={({ href, ...props }) => <Link to={href} {...props} />} />
```

`Nav` is a landmark with links (or buttons, for items without `href`); the current one is filled and has `aria-current="page"`. It follows its own width: a list in a sidebar, a grid of two to four columns when it sits across the page, as `Layout` puts it on a phone. `orientation="horizontal"` is a row, and `compact="list"` or `"grid"` holds one shape. `renderLink` is optional, for a router's link.

## Links that open a new tab

`<Button href="..." target="_blank">` gets `rel="noopener noreferrer"` unless you pass your own `rel`, and a screen reader hears "(opens in a new tab)" after the label. `target`, `rel` and `download` need `href`.

## Disclosure

```jsx
<Collapsible trigger="Drawing notes" defaultOpen>All sizes in millimetres.</Collapsible>
<Accordion defaultValue="a" items={[
  { id: 'a', title: 'Plan', content: 'Ground floor.' },
  { id: 'b', title: 'Section', content: 'Through the stair.' },
]} />
```

`Accordion` keeps one section open; `type="multiple"` lets any number be, and `collapsible={false}` always keeps one. Arrow keys, Home and End move between its headers, which are headings of `headingLevel` (3 unless you set it).

## Forms

`Button` and `IconButton` are `type="button"`, so give the one that sends a form `type="submit"`. `Input`, `Textarea` and `Select` take `label`, `hint` and `error`: the label alone is the field's name and their outline uses `--line-field` (3:1 in every mode, as for `Checkbox`, `Radio`, `Switch` and `SegmentedControl`), the rest (with an `Input` `suffix`) is its description; `required` on a `Select` marks it, but checking the value is up to you.

```jsx
<form onSubmit={save}>
  <Input label="Title" required />
  <Select label="Scale" options={scales} value={scale} onChange={setScale} required error={scaleError} />
  <Button type="submit">Save</Button>
  <Button variant="ghost" onClick={cancel}>Cancel</Button>
</form>
```

## Numbers, money and files

```jsx
<NumberInput label="Quantity" locale="it-IT" min={1} decimals={2} value={qty} onChange={setQty} />
<MoneyInput label="Price" currency="EUR" locale="it-IT" minorUnits value={cents} onChange={setCents} />
<FileInput label="Photos" accept="image/*" multiple maxSize={5_000_000} value={files} onChange={setFiles} />
```

`NumberInput` and `MoneyInput` read and write numbers the way `locale` does (`1.234,50` in it-IT, `1,234.50` in en), and their value is a number or `null`. What is typed is left alone until the field is left or Enter is pressed, then it is read and written again in the locale's way. A number pasted with the other marks (`1,234.50` in it-IT) is read too; text that is no number, or one with thousands grouped wrongly (`1.23` in it-IT), outside `min` and `max` or with more than `decimals` decimals stays in the field with a message, its value is `null` and the browser holds the form back. `MoneyInput` shows the currency's symbol where the locale puts it and its decimals (2 for EUR, 0 for JPY), takes the symbol or code off what is pasted, and with `minorUnits` its value, `min` and `max` are integers of the smallest unit (cents), so sums stay exact. With `name`, both post plain digits (`1234.5`, or `123450` in minor units).

`FileInput` only picks files: `onChange` gives the `File` objects, and sending them is up to you. The native file input stays underneath, so the keyboard and screen readers use it as they always do; files can also be dropped on the box. The chosen files are listed by name and size, each with a remove button named with the file. Files that `accept` or `maxSize` turn away are named under the box with the reason. With `name` the files are posted with the form.

## Dates and times

```jsx
<DatePicker label="Date" name="date" locale="it-IT" min="2026-12-01" disabledDates={isClosed} value={date} onChange={setDate} />
<TimeSlotList aria-label="Time" locale="it-IT" value={time} onChange={setTime}
  slots={[{ value: '19:30' }, { value: '20:00', disabled: true, hint: 'Full' }]} />
```

Dates go in and out as `YYYY-MM-DD` strings (never `Date` objects, so no time zone moves them), times as `HH:MM`; people see them the way `locale` writes them. `DatePicker` reads what is typed in that order when the field is left or Enter is pressed. While the text is not a date that can be used it shows a message, its value is `null` and the browser holds the form back. `Calendar` is the month on its own. Rendered on a server without a `value`, `month` or `defaultMonth` it stays hidden until the browser knows today's date.

## Messages and focus

Dismissing an `Alert` removes the button that had focus, so move focus somewhere that still exists:

```jsx
function SaveError() {
  const [error, setError] = useState(null);
  const retry = useRef(null);
  const dismiss = () => { setError(null); retry.current.focus(); };
  return (<>
    {error && <Alert variant="error" title="Could not save" onDismiss={dismiss}>{error}</Alert>}
    <Button ref={retry} onClick={() => setError('Check the connection and try again.')}>Save</Button>
  </>);
}
```

To show a message from code, put one `<ToastRegion />` inside `MatitaProvider` and call `useToast()`:

```jsx
const { show } = useToast();
const remove = sheet => {
  hide(sheet);
  show({ tone: 'success', title: 'Sheet removed', duration: 10000,
    action: dismiss => <Button size="sm" onClick={() => { restore(sheet); dismiss(); }}>Undo</Button> });
};
```

A toast stays 5 seconds; `duration: 0` keeps it until it is dismissed, which suits errors and anything people have to act on. The clock stops under the pointer, while focus is inside and while the page is hidden. Three show at once (`max`) and the rest wait. Escape dismisses the toast that has focus, and focus goes to the next toast or back to where it was.

## Other languages

These words the components say by themselves have English defaults you can replace:

| Component | Prop | Default |
|---|---|---|
| `Alert` | `variantLabel`, `dismissLabel` | the variant ("Error"), "Dismiss" |
| `Dialog` | `closeLabel` | "Close" |
| `Toast` | `dismissLabel` | "Dismiss" |
| `ToastRegion` | `label`, `dismissLabel` | "Notifications", "Dismiss" |
| `Tag` | `removeLabel` | "Remove" |
| `Stat` | `trendLabel` | "Up", "Down", "No change" |
| `Select` | `placeholder` | "Select…" |
| `Breadcrumb` | `label` | "Breadcrumb" |
| `Pagination` | `label`, `previousLabel`, `nextLabel` | "Pagination", "Previous page", "Next page" |
| `Calendar`, `DatePicker` | `previousLabel`, `nextLabel` | "Previous month", "Next month" |
| `DatePicker` | `openLabel`, `invalidMessage`, `unavailableMessage` | "Choose date", "This is not a date", "This day is not available" |
| `NumberInput`, `MoneyInput` | `invalidMessage`, `minMessage`, `maxMessage`, `decimalsMessage` | "This is not a number", "The lowest is …", "The highest is …", "Use at most n decimals" |
| `FileInput` | `chooseLabel`, `dropLabel`, `emptyLabel`, `removeLabel`, `filesLabel`, `typeMessage`, `sizeMessage` | "Choose file(s)", "or drop it (them) here", "No file chosen", "Remove", "Chosen files", "This type of file is not accepted", "This file is too large" |
| `Button` with `target="_blank"` | `newTabLabel` | "(opens in a new tab)" |
| `SkipLink` | children | "Skip to content" |
| `Tweaks` | `title`, `labels` | "Tweaks", and its control and option names |
| `TitleBlock` | `label`, `projectLabel`, `revisionsLabel` | "Title block", "Project", "Revisions" |
| `DraftProgress` | `label`, `completeLabel` | "Drafting", "complete" |
| `NorthArrow`, `ScaleBar` | `aria-label` | "North arrow", "Scale bar, 0 to 5 M at 1:100" |

## Responsive

Components shrink to fit their container and never overflow it. A `Row` wraps (or, with `collapse`, becomes a stack) and a `Layout` moves its sidebar above the content by their own width, not the screen's. Tables scroll sideways inside their own wrapper (a tab stop then, named by the table's `caption` or `aria-label`), tabs scroll with a fade at the cut edge (or go to more lines with `wrap`), pagination drops page numbers to keep one row, a stepper turns vertical when it runs out of room, and menus and select lists open toward the side that has space. On touch screens, hit areas grow to 44px.

## Notes

- `Select` is a custom listbox: `onChange` receives the value, not an event.
- Icons come from `@matita/icons` (peer dependency, 0.4 or newer).

## Licence

MIT
