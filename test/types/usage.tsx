import * as React from 'react';
import { Calendar, DatePicker, TimeSlotList, NumberInput, MoneyInput, FileInput, Nav, ToastRegion, useToast, Accordion, Collapsible, Pagination, TitleBlock, NorthArrow, ScaleBar, DraftProgress, Breadcrumb, Button, Input, Select, Checkbox, Table, Menu, Dialog, Tabs, Icon, MatitaProvider, useMatita, Tweaks, Card, Layout, Row, Column, Stack, Switch, Radio, Tag, TabPanel, SkipLink, VisuallyHidden, Stat, List, ListItem, EmptyState, PageHeader, SegmentedControl, Textarea, Alert, Dialog as Dlg, Toast, IconButton } from '../../src/index';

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


export const links = (<>
  <Button href="https://example.com" target="_blank" rel="me" hrefLang="it" newTabLabel="(si apre in una nuova scheda)">a</Button>
  <Button href="/plan.pdf" download="plan.pdf" mode="pencil" aria-label="Plan">a</Button>
  <Button href={Math.random() > 2 ? '/a' : undefined} type="submit">a</Button>
</>);
// @ts-expect-error target needs href
export const bad10 = <Button target="_blank">a</Button>;
// @ts-expect-error download needs href
export const bad11 = <Button download>a</Button>;

export const disclosure = (<>
  <Collapsible trigger="More" defaultOpen onOpenChange={o => o === true} id="c" data-x="1">body</Collapsible>
  <Accordion items={[{ id: 'a', title: 'A', content: 'x' }]} collapsible={false} onChange={id => id?.toUpperCase()} aria-label="x" />
  <Accordion type="multiple" items={[{ title: 'A', content: 'x' }]} defaultValue={['a']} onChange={ids => ids.length} />
</>);
// @ts-expect-error several open sections need type="multiple"
export const bad12 = <Accordion defaultValue={['a']} />;

export const italian = (<>
  <Pagination label="Pagine" previousLabel="Precedente" nextLabel="Successiva" count={3} />
  <Tweaks title="Aspetto" labels={{ mode: 'Modo', pencil: 'Matita', lines: 'Linee' }} />
  <TitleBlock label="Cartiglio" projectLabel="Progetto" revisionsLabel="Revisioni" />
  <DraftProgress completeLabel="completo" /><NorthArrow aria-label="Nord" /><ScaleBar aria-label="Scala" />
</>);
// @ts-expect-error unknown word
export const bad13 = <Tweaks labels={{ nope: 'x' }} />;

type RouterLinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string };
declare const RouterLink: (p: RouterLinkProps) => React.JSX.Element;
export const navs = (<>
  <Nav aria-label="Main" items={[{ id: 'a', label: 'A', href: '/a', icon: 'home', badge: 3 }, { label: 'B', disabled: true }]} value="a" onSelect={(id, e) => { e.preventDefault(); id.toUpperCase(); }} orientation="horizontal" compact="grid" mode="pencil" id="n" />
  <Nav aria-labelledby="h" renderLink={({ href, ...p }, item) => <RouterLink to={href} title={item.id} {...p} />} />
</>);
// @ts-expect-error the landmark needs a name
export const bad14 = <Nav items={[]} />;

export const Toasts = () => {
  const { show, dismiss } = useToast();
  const id: string = show({ tone: 'danger', title: 'T', children: 'c', duration: 0, action: close => <Button onClick={close}>Undo</Button> });
  show({ title: 'T', action: <Button>Ok</Button> });
  return <><Button onClick={() => dismiss(id)}>x</Button><ToastRegion position="top" max={2} label="Avvisi" dismissLabel="Chiudi" /><Toast role="note" id="t" /></>;
};
// @ts-expect-error unknown corner
export const bad15 = <ToastRegion position="middle" />;
export const a11y = (<>
  <Dialog title="T" headingLevel={2} description="d" aria-describedby="x" /><Dialog aria-label="n" />
  <Table aria-label="Sheets" /><Tabs items={[{ id: 'a', label: 'A', count: 3, countLabel: 'dishes' }]} />
  <Accordion headingLevel={2} items={[]} />
</>);

export const booking = (<>
  <Calendar aria-label="Day" value={null} month="2026-12" onChange={d => d.slice(0, 4)} onMonthChange={m => m.length} min="2026-12-01" max="2027-01-31" disabledDates={d => d === '2026-12-25'} locale="it-IT" autoFocus mode="pencil" id="c" />
  <DatePicker ref={inp} label="Date" hint="h" error="e" name="date" id="d" required size="sm" defaultValue="2026-12-25" onChange={d => d?.slice(0, 4)} openLabel="Scegli" invalidMessage="No" unavailableMessage="No" previousLabel="a" nextLabel="b" onBlur={e => e.currentTarget.value} data-x="1" />
  <TimeSlotList aria-label="Time" slots={[{ value: '19:30' }, { value: 'late', label: 'Late', hint: 'Full', disabled: true }]} value="19:30" onChange={v => v.toUpperCase()} columns={3} name="time" locale="it-IT" />
</>);
// @ts-expect-error a date is a string, not a Date
export const bad16 = <DatePicker value={new Date()} />;

export const amounts = (<>
  <NumberInput ref={inp} label="Qty" hint="h" error="e" name="qty" locale="it-IT" value={null} defaultValue={2} onChange={n => n?.toFixed(2)} min={0} max={10} decimals={2} invalidMessage="No" minMessage={m => 'min ' + m} maxMessage="Too big" decimalsMessage={d => String(d)} size="sm" required placeholder="0" mode="pencil" onBlur={e => e.currentTarget.value} data-x="1" />
  <MoneyInput ref={inp} label="Price" currency="EUR" locale="it-IT" minorUnits value={123450} onChange={n => n ?? 0} min={0} decimals={2} suffix="/h" />
  <FileInput ref={inp} label="Photos" hint="JPG" error="e" accept="image/*,.pdf" multiple maxSize={5e6} required name="photos" locale="it-IT" value={[]} onChange={fs => fs.map(f => f.name)}
    chooseLabel="Scegli" dropLabel="o trascina" emptyLabel="Nessun file" removeLabel="Rimuovi" filesLabel="File" typeMessage="Tipo" sizeMessage="Grande" className="c" style={{}} mode="ink" />
</>);
// @ts-expect-error a number is a number, not a string
export const bad17 = <NumberInput value="12" />;
// @ts-expect-error files are File objects
export const bad18 = <FileInput value={['a.pdf']} />;
// @ts-expect-error the internal props of the money field are not public
export const bad19 = <NumberInput minor={2} />;
