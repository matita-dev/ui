import * as React from 'react';
import { Breadcrumb, Button, Input, Select, Checkbox, Table, Menu, Dialog, Tabs, Icon, MatitaProvider, useMatita, Tweaks, Card, Layout, Row, Column, Stack, Switch, Radio, Tag, TabPanel, SkipLink, VisuallyHidden, Stat, List, ListItem, EmptyState, PageHeader, SegmentedControl, Textarea, Alert, Dialog as Dlg, Toast, IconButton } from '../../src/index';

const btn = React.createRef<HTMLButtonElement>();
const inp = React.createRef<HTMLInputElement>();

export const ok = (
  <MatitaProvider mode="pencil" hand="sketchy" lineWeight={1.5}>
    <Tweaks floating />
    <Button ref={btn as any} variant="accent" size="lg" icon="check" className="x" onClick={() => {}} aria-label="save">Save</Button>
    <Button href="/a" mode="blueprint">Link</Button>
    <Button variant="danger" loading disabled>Delete</Button>
    <Input ref={inp} label="Name" error="Required" size="sm" onChange={e => e.target.value} />
    <Select options={['a', { value: 'b', label: 'B' }]} onChange={v => v.toUpperCase()} />
    <Checkbox label="x" onChange={on => on === true} />
    <Tabs items={['a', { id: 'b', label: 'B', count: 2 }]} variant="segmented" onChange={id => id.toUpperCase()} />
    <Table columns={[{ key: 'n', label: 'N', render: (r: { n: number }) => r.n }]} rows={[{ id: 1, n: 1 }]} />
    <Menu items={[{ label: 'A', danger: true }, { divider: true }]} trigger={<Button>m</Button>} />
    <Dialog title="T" onClose={() => {}} footer={<Button>ok</Button>} />
    <Card title="c" interactive padding={16} />
    <Icon name="check" size={20} />
  </MatitaProvider>
);
export const cfg = () => useMatita().set({ mode: 'blueprint' });

export const layout = (
  <Layout header="h" sidebar="s" sidebarSide="right" padding={5}>
    <Row collapse divided gap={6} align="center">
      <Column span={4} minWidth={200}>a</Column>
      <Stack as="ul" gap="2rem" justify="between" orientation="horizontal" reverse wrap>b</Stack>
    </Row>
  </Layout>
);
// @ts-expect-error span is out of 12
export const bad4 = <Column span={13} />;

// @ts-expect-error unknown variant
export const bad1 = <Button variant="nope" />;
// @ts-expect-error unknown mode
export const bad2 = <Card mode="neon" />;
// @ts-expect-error icon needs a name
export const bad3 = <Icon />;

export const named = (
  <>
    <Checkbox aria-label="Buy milk" id="a" name="n" data-id="1" invalid required onFocus={() => {}} />
    <Switch aria-labelledby="t" />
    <Radio options={['a']} aria-label="Pick" invalid />
    <Card title="c" aria-label="x" id="y" role="group" />
    <Tag aria-label="f" id="g" data-x="1">t</Tag>
    <Tag onClick={(e: React.MouseEvent<HTMLElement>) => e.preventDefault()} disabled>t</Tag>
  </>
);

export const panels = (<><Tabs id="v" items={['a']} /><TabPanel tabs="v" for="a" active aria-label="x" /></>);
// @ts-expect-error a panel needs its tabs
export const bad5 = <TabPanel for="a" />;

export const skip = (<><SkipLink href="#c" /><Layout contentId="c">x</Layout><VisuallyHidden as="h2">Notes</VisuallyHidden></>);

export const stat = <Stat value="1,204" label="Notes" icon="file" delta="+12" trend="up" hint="this week" aria-label="Notes" />;
// @ts-expect-error a stat needs its label
export const bad6 = <Stat value={1} />;

export const list = (<List aria-label="Tasks" divided gap={2}><ListItem leading={<Checkbox aria-label="a" />} meta="Mon" actions={<Button>e</Button>} done selected revealActions onClick={() => {}}>a</ListItem><ListItem href="/x" interactive>b</ListItem></List>);

export const hdr = (<><PageHeader eyebrow="Sheet 01" title={<>Good <em>morning</em></>} description="d" actions={<Button>New</Button>} level={2} headingRef={React.createRef<HTMLHeadingElement>()} />
  <EmptyState icon="search" title="No notes" size="sm" headingLevel={2} framed live action={<Button>Add</Button>}>Try another word.</EmptyState></>);
// @ts-expect-error a page header needs a title
export const bad7 = <PageHeader />;

export const seg = <SegmentedControl aria-label="Sheet" options={['ink', { value: 'pencil', label: 'Pencil', icon: 'pencil' }]} defaultValue="ink" onChange={v => v.toUpperCase()} size="sm" name="sheet" />;

const ta = React.createRef<HTMLTextAreaElement>();
export const fields = (<><Textarea ref={ta} label="Notes" hint="h" error="e" invalid required rows={4} maxLength={200} autoSize maxRows={8} size="sm" className="x" onChange={e => e.target.value} />
  <Alert variant="warning" title="Careful" icon="info" onDismiss={() => {}} dismissLabel="Chiudi" action={<Button>Ok</Button>} role="note">Text</Alert></>);
// @ts-expect-error unknown variant
export const bad8 = <Alert variant="nope" />;

export const labels = (<>
  <Alert variant="danger" variantLabel="Errore" />
  <Dlg closeLabel="Chiudi" />
  <Toast tone="danger" onClose={() => {}} dismissLabel="Ignora" />
  <IconButton icon="x" label="x" type="submit" />
  <Select label="Pen" options={['a']} hint="h" error="e" required id="pen" aria-describedby="d" aria-label="p" data-testid="s" onBlur={e => e.currentTarget.value} onChange={v => v.toUpperCase()} />
</>);
// @ts-expect-error unknown button type
export const bad9 = <IconButton icon="x" label="x" type="menu" />;
export const wrapped = <Tabs items={['a']} wrap />;
export const crumbs = <Breadcrumb label="Percorso" items={[{ label: 'Home' }]} />;
export const crumbsNative = <Breadcrumb id="c" role="navigation" aria-labelledby="h" data-testid="crumbs" items={[]} />;

/* config prop and system mode */
export const withConfig = () => (
  <MatitaProvider config={{ look: { mode: 'system', systemModes: { dark: 'pencil' } }, icons: { size: 20 } }} lineWeight={1.2} mode="system" hand="auto">
    <span />
  </MatitaProvider>
);
export const readConfig = () => { const m = useMatita(); const d: boolean = m.prefersDark; const s: 'ink' | 'pencil' | 'blueprint' | 'system' = m.modeSetting; const n: number = m.config.icons.size; m.set({ mode: 'system' }); return [d, s, n, m.resolved.mode]; };

export const iconProps = <Icon name="check" strokeWidth={2} weight={1} pencil={false} mirror="auto" seed={2} />;
// @ts-expect-error mirror is true, false or auto
export const iconBad = <Icon name="check" mirror="sideways" />;
