# Matita UI

Pencil-style React components. Text and behavior stay crisp and accessible; borders, fills and checks are drawn by code, so the same component looks the same every time. 50 components, three modes (ink, pencil, blueprint), responsive from 320px up.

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

## Icon defaults and line weight

`Icon` reads its defaults from the provider config: `icons.size` (16), `icons.color` (`currentColor`), `icons.seed` (0), `icons.strokeWidth` (1.6), `icons.pencil` and `icons.mirror`. A prop on the icon always wins. The stroke follows the line weight: **stroke = `icons.strokeWidth` x `look.lineWeight`**, so `lineWeight: 1.5` draws 2.4 with the default 1.6. A `strokeWidth` (or `weight`) prop is used as given and is not scaled. With no config and `lineWeight` 1 the icon is drawn exactly as before.

```jsx
<MatitaProvider config={{ look: { lineWeight: 1.25 }, icons: { size: 20, strokeWidth: 1.5 } }}>
  <Icon name="search" />                {/* 20px, stroke 1.875 */}
  <Icon name="search" strokeWidth={2} />{/* stroke 2, as given */}
</MatitaProvider>
```

`pencil={false}` keeps the graphite grain off in pencil mode; `mirror` draws the icon flipped (`'auto'`, the default, does not flip yet). `icons.rough`, `icons.aliases` and `icons.replace` are not read by `Icon` yet.

## Components

- **Core:** Button, IconButton, Badge, Tag, Card, Icon, Divider, PageHeader
- **Forms:** Input, Textarea, Select, Checkbox, Radio, Switch, SegmentedControl
- **Navigation:** Tabs, TabPanel, Breadcrumb, Pagination, Menu, Stepper
- **Data and feedback:** Table, Stat, List, ListItem, EmptyState, Alert, Dialog, Toast, Tooltip
- **Accessibility:** SkipLink, VisuallyHidden
- **Layout:** Layout, Stack, Row, Column
- **Drafting:** Frame, GridRails, CornerMarks, Hatch, SectionLabel, Dimension, Callout, Sheet, TitleBlock, ViewTitle, ScaleBar, NorthArrow, LevelMarker, DraftProgress

Every component takes `className`, `style` and `mode`, and forwards its `ref` to the root element (`Input`, `Textarea` and `Select` give it to the field itself).

## Layout

```jsx
<Layout header={<Nav />} sidebar={<Menu items={items} />}>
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

## Other languages

These words the components say by themselves have English defaults you can replace:

| Component | Prop | Default |
|---|---|---|
| `Alert` | `variantLabel`, `dismissLabel` | the variant ("Error"), "Dismiss" |
| `Dialog` | `closeLabel` | "Close" |
| `Toast` | `dismissLabel` | "Dismiss" |
| `Tag` | `removeLabel` | "Remove" |
| `Stat` | `trendLabel` | "Up", "Down", "No change" |
| `Select` | `placeholder` | "Select…" |
| `Breadcrumb` | `label` | "Breadcrumb" |

`Pagination`, `TitleBlock`, `NorthArrow`, `ScaleBar` and `Tweaks` still have some fixed English of their own.

## Responsive

Components shrink to fit their container and never overflow it. A `Row` wraps (or, with `collapse`, becomes a stack) and a `Layout` moves its sidebar above the content by their own width, not the screen's. Tables scroll sideways inside their own wrapper, tabs scroll with a fade at the cut edge (or go to more lines with `wrap`), pagination drops page numbers to keep one row, a stepper turns vertical when it runs out of room, and menus and select lists open toward the side that has space. On touch screens, hit areas grow to 44px.

## Notes

- `Select` is a custom listbox: `onChange` receives the value, not an event.
- Icons come from `@matita/icons` (peer dependency, 0.4 or newer).

## Licence

MIT
