import * as React from 'react';

export type Mode = 'ink' | 'pencil' | 'blueprint';
export type Grid = 'none' | 'lines' | 'dots';
export type Hand = 'sketchy' | 'clean';
export type Tone = 'ink' | 'blue' | 'red';

export const MODES: readonly Mode[];
export const GRIDS: readonly Grid[];
export const HANDS: readonly Hand[];

/* ---- Provider, scope, hooks ---- */

export interface MatitaProviderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Starting mode. Default 'ink'. */
  mode?: Mode;
  /** Construction grid behind the page. Default 'none'. */
  grid?: Grid;
  /** 'sketchy' draws the lines by hand in any mode; left out it follows the mode (sketchy in pencil, clean otherwise). */
  hand?: Hand;
  /** How loose the hand is, 0 to 1. Default 1. */
  roughness?: number;
  /** How heavy the lines are, 0.5 to 3. Default 1. */
  lineWeight?: number;
  /** Animate mode changes. Default true. */
  animate?: boolean;
  /** Draw the lines in when the page first mounts. Default false. */
  drawOnMount?: boolean;
  lettering?: string;
  children?: React.ReactNode;
}
export function MatitaProvider(props: MatitaProviderProps): React.JSX.Element;

export interface MatitaSettings {
  mode: Mode;
  grid: Grid;
  hand: Hand;
  roughness: number;
  lineWeight: number;
  /** Change any of the settings later. */
  set(patch: Partial<Pick<MatitaSettings, 'mode' | 'grid' | 'hand' | 'roughness' | 'lineWeight'>>): void;
  /** Re-draft the pencil linework. */
  redraw(): void;
}
export function useMatita(): MatitaSettings;

export function Scope(props: { mode?: Mode; children?: React.ReactNode }): React.JSX.Element;

export type WithMode<P> = P & {
  /** Render this component in its own mode (ink, pencil or blueprint). */
  mode?: Mode;
};
export function withScope<P>(Component: React.ComponentType<P>): React.ForwardRefExoticComponent<WithMode<P>>;

export interface TweaksProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  controls?: Array<'mode' | 'grid' | 'hand' | 'line' | 'redraw'>;
  title?: React.ReactNode;
  /** Stick to the top of the page. Default true. */
  sticky?: boolean;
  /** A foldable panel in the bottom-right corner instead of a bar. */
  floating?: boolean;
  /** Its words in another language; the ones you leave out stay English. */
  labels?: Partial<Record<'mode' | 'grid' | 'hand' | 'line' | 'redraw' | Mode | Hand | Grid, string>>;
}
export function Tweaks(props: TweaksProps): React.JSX.Element;

export const DrawingMode: React.ComponentType<any>;
export const drawingModeContext: React.Context<Mode>;
export function drawAnim(axis: 'h' | 'v' | 's' | 'p', delay?: number): React.CSSProperties;

/* ---- Shared shapes. Every component takes `className`, `style` and `mode`, and passes a `ref` to its root element
   (Input, Textarea and Select give it to the inner <input>, <textarea> and button). ---- */

type Size = 'sm' | 'md' | 'lg';
type Base<El extends HTMLElement> = { className?: string; style?: React.CSSProperties; ref?: React.Ref<El>; children?: React.ReactNode };
type Native<El extends HTMLElement, Own> = Omit<React.HTMLAttributes<El>, keyof Own | 'children'> & Own;

/* ---- Core ---- */

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger' | 'link';
export interface ButtonOwn extends Base<HTMLElement> {
  variant?: ButtonVariant;
  size?: Size;
  /** Icon name from @matita/icons, shown before the label. */
  icon?: string;
  /** Icon name from @matita/icons, shown after the label. */
  iconRight?: string;
  /** Native disabled: not focusable, not clickable. On a link (`href`) it removes the href and sets aria-disabled. */
  disabled?: boolean;
  /** Shows a spinner and blocks clicks but stays focusable (aria-busy, aria-disabled). */
  loading?: boolean;
  fullWidth?: boolean;
  /** Renders an <a> instead of a <button>. */
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  /** Default 'button': in a form, pass 'submit' on the button that sends it. */
  type?: 'button' | 'submit' | 'reset';
}
type AnchorOnly = Pick<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel' | 'download' | 'hrefLang' | 'ping' | 'referrerPolicy'>;
/** A Button without link attributes. `href` alone is fine here; `target`, `rel` and `download` need it (ButtonLinkProps). */
export type ButtonPlainProps = Native<HTMLElement, ButtonOwn> & { [K in keyof AnchorOnly | 'newTabLabel']?: never };
/** A Button with `href`: a real link, with a link's attributes. */
export type ButtonLinkProps = Omit<Native<HTMLElement, ButtonOwn>, 'href' | 'type' | keyof AnchorOnly> & Omit<AnchorOnly, 'rel'> & {
  href: string;
  /** Default 'noopener noreferrer' with target="_blank"; what you pass is used as it is. */
  rel?: string;
  type?: string;
  /** Said by a screen reader after the label when target is "_blank". Default '(opens in a new tab)'; pass '' for none. */
  newTabLabel?: string;
};
export const Button: React.ForwardRefExoticComponent<WithMode<ButtonPlainProps | ButtonLinkProps>>;

export interface IconButtonOwn extends Base<HTMLButtonElement> {
  icon: string;
  /** Accessible name; also the tooltip. */
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Default 'button'. */
  type?: 'button' | 'submit' | 'reset';
}
export const IconButton: React.ForwardRefExoticComponent<WithMode<Native<HTMLButtonElement, IconButtonOwn>>>;

export interface BadgeOwn extends Base<HTMLSpanElement> {
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'outline' | 'inverse';
  dot?: boolean;
}
export const Badge: React.ForwardRefExoticComponent<WithMode<BadgeOwn>>;

export interface TagOwn extends Base<HTMLElement> {
  selected?: boolean;
  /** Makes the tag a real button (a tab stop; Enter and Space). Without it the tag is a plain span. */
  onClick?: React.MouseEventHandler<HTMLElement>;
  /** With onClick: the button is disabled and leaves the tab order. */
  disabled?: boolean;
  /** Shows a remove button. */
  onRemove?: () => void;
  /** Accessible name of the remove button. Default 'Remove'. */
  removeLabel?: string;
}
/** Other attributes (aria-*, id, data-*, role...) go on the root; with onClick and onRemove, aria-* go to the label button and the rest to the root span. */
export const Tag: React.ForwardRefExoticComponent<WithMode<Native<HTMLElement, TagOwn>>>;

export interface CardOwn extends Base<HTMLElement> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  media?: React.ReactNode;
  footer?: React.ReactNode;
  /** Drafting corner marks instead of a border. */
  marks?: boolean;
  interactive?: boolean;
  /** Renders an <a> instead of a <div>. */
  href?: string;
  padding?: number | string;
}
/** Other attributes (aria-*, id, data-*, role...) go on the root. */
export const Card: React.ForwardRefExoticComponent<WithMode<Native<HTMLElement, CardOwn>>>;

export interface IconOwn extends Omit<React.SVGAttributes<SVGSVGElement>, 'name' | 'color'> {
  /** Icon name from @matita/icons. */
  name: string;
  size?: number;
  color?: string;
  seed?: number;
}
export const Icon: React.ForwardRefExoticComponent<WithMode<IconOwn> & React.RefAttributes<SVGSVGElement>>;

export interface PageHeaderOwn extends Omit<Base<HTMLElement>, 'children'> {
  eyebrow?: React.ReactNode;
  /** The heading. A node, so <em>word</em> is set in the serif italic. */
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Buttons at the end; they wrap under the text when there is no room beside it. */
  actions?: React.ReactNode;
  /** Shown above the heading, such as a Breadcrumb. */
  breadcrumb?: React.ReactNode;
  /** Heading level, 1 to 6. Default 1. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Ref of the heading itself (tabIndex -1), to move focus there when the route changes. */
  headingRef?: React.Ref<HTMLHeadingElement>;
}
export const PageHeader: React.ForwardRefExoticComponent<WithMode<Native<HTMLElement, PageHeaderOwn>>>;

export interface EmptyStateOwn extends Base<HTMLDivElement> {
  /** Icon name from @matita/icons; decoration only. Default 'inbox'; pass '' for none. */
  icon?: string;
  /** The heading. */
  title?: React.ReactNode;
  /** Children are the line or two of explanation. */
  /** A control under the text, such as a Button. */
  action?: React.ReactNode;
  size?: 'sm' | 'md';
  /** Heading level, 1 to 6. Default 3. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** A dashed outline. */
  framed?: boolean;
  /** role=status. Changes to a status region that is already on the page are announced; one that mounts already filled may not be, so keep it mounted and change its content (or move focus to it) if the change must be heard. */
  live?: boolean;
}
export const EmptyState: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, EmptyStateOwn>>>;

export interface InputOwn extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'style' | 'className'> {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  /** Error message; also turns the field red. */
  error?: React.ReactNode;
  icon?: string;
  suffix?: React.ReactNode;
  size?: Size;
  /** Applied to the outer box. */
  className?: string;
  style?: React.CSSProperties;
}
export const Input: React.ForwardRefExoticComponent<WithMode<InputOwn> & React.RefAttributes<HTMLInputElement>>;

export interface TextareaOwn extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'style' | 'className'> {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  /** Error message (role=alert, linked by aria-describedby); also turns the field red. */
  error?: React.ReactNode;
  /** Red and aria-invalid without a message. */
  invalid?: boolean;
  required?: boolean;
  /** Visible rows. Default 3. */
  rows?: number;
  /** Limits the text and shows an "n/max" counter, part of the field's description. */
  maxLength?: number;
  /** Grow with the text instead of scrolling. */
  autoSize?: boolean;
  /** With autoSize, the most rows it grows to before it scrolls. */
  maxRows?: number;
  /** 'sm' starts at two rows unless `rows` says otherwise. */
  size?: 'sm' | 'md';
  /** Applied to the wrapper. */
  className?: string;
  style?: React.CSSProperties;
}
export const Textarea: React.ForwardRefExoticComponent<WithMode<TextareaOwn> & React.RefAttributes<HTMLTextAreaElement>>;

export type Option = string | { value: string; label: React.ReactNode };

export interface SelectOwn extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'value' | 'defaultValue' | 'onChange' | 'name' | 'type' | 'role' | 'disabled' | 'className' | 'style'> {
  label?: React.ReactNode;
  /** Text under the field, part of its description. */
  hint?: React.ReactNode;
  /** Error message (role=alert, linked by aria-describedby, aria-invalid); replaces the hint and turns the field red. */
  error?: React.ReactNode;
  /** Marks the label and sets aria-required. The form does not validate it: check the value yourself. */
  required?: boolean;
  options?: Option[];
  value?: string;
  defaultValue?: string;
  /** Called with the chosen option's value. */
  onChange?: (value: string) => void;
  /** Posts the value with a form, through a hidden input. */
  name?: string;
  /** Shown when no option matches the value. */
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}
/** A listbox as wide as the field; long options wrap inside it. The ref is the field's button, which also takes `id`, aria-* and data-* attributes and handlers. */
export const Select: React.ForwardRefExoticComponent<WithMode<SelectOwn> & React.RefAttributes<HTMLButtonElement>>;

/** The focusable box takes the other attributes (aria-*, id, data-*, handlers); the label wrapper keeps className, style and ref. */
type NativeBox<Own> = Omit<React.HTMLAttributes<HTMLSpanElement>, keyof Own | 'children' | 'onChange' | 'role' | 'defaultChecked'> & Own;
export interface CheckboxOwn extends Base<HTMLLabelElement> {
  label?: React.ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** Marks the box as having an error (aria-invalid, red border). */
  invalid?: boolean;
  /** aria-required on the box. */
  required?: boolean;
  /** Posts a hidden input with `value` while checked. */
  name?: string;
  value?: string;
}
/** Name it with `label`, or `aria-label` / `aria-labelledby`. Other attributes (aria-*, id, data-*, onFocus...) go on the focusable role="checkbox" element, not the label wrapper. */
export const Checkbox: React.ForwardRefExoticComponent<WithMode<NativeBox<CheckboxOwn>>>;

export interface RadioOwn extends Base<HTMLDivElement> {
  options?: Option[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  direction?: 'row' | 'column';
  invalid?: boolean;
  required?: boolean;
}
/** Name the group with `aria-label` or `aria-labelledby`; other attributes go on the radiogroup root. With `name` the value is posted in a hidden input. */
export const Radio: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, RadioOwn>>>;

export interface SwitchOwn extends Base<HTMLLabelElement> {
  label?: React.ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** Marks the box as having an error (aria-invalid, red border). */
  invalid?: boolean;
  /** aria-required on the box. */
  required?: boolean;
  /** Posts a hidden input with `value` while checked. */
  name?: string;
  value?: string;
}
/** Name it with `label`, or `aria-label` / `aria-labelledby`. Other attributes (aria-*, id, data-*, onFocus...) go on the focusable role="switch" element, not the label wrapper. */
export const Switch: React.ForwardRefExoticComponent<WithMode<NativeBox<SwitchOwn>>>;

/* ---- Data ---- */

export interface StatOwn extends Base<HTMLDivElement> {
  /** The figure. */
  value: React.ReactNode;
  /** What it counts; read before the figure. */
  label: React.ReactNode;
  /** Icon name from @matita/icons; decoration only. */
  icon?: string;
  /** The change, as text ("+12%", "3 since Monday"). */
  delta?: React.ReactNode;
  /** Adds an arrow and a spoken word to the change; never colour alone. */
  trend?: 'up' | 'down' | 'flat';
  /** Spoken word for the trend. Default 'Up', 'Down' or 'No change'. */
  trendLabel?: string;
  hint?: React.ReactNode;
}
export const Stat: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, StatOwn>>>;

export interface ListOwn extends Base<HTMLElement> {
  /** 'ul' (default) or 'ol'. */
  as?: 'ul' | 'ol';
  /** Draw a line between the rows. */
  divided?: boolean;
  /** Space between rows, a step of the spacing scale or a CSS length. Default 0. */
  gap?: Space;
}
/** Name it with `aria-label` or `aria-labelledby`. */
export const List: React.ForwardRefExoticComponent<WithMode<Native<HTMLElement, ListOwn>>>;

export interface ListItemOwn extends Base<HTMLElement> {
  /** A control or icon before the content, such as a Checkbox. */
  leading?: React.ReactNode;
  /** Small text after the content (a date, a count). */
  meta?: React.ReactNode;
  /** Controls at the end of the row, such as IconButtons. Separate tab stops, after the content. */
  actions?: React.ReactNode;
  /** The current row (aria-current, tinted, with a bar). */
  selected?: boolean;
  /** Struck through and muted. Say the state with a Checkbox as well. */
  done?: boolean;
  /** Makes the content a button even without `onClick`; `href` makes it a link. */
  interactive?: boolean;
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  /** Show the actions on hover only for a mouse; always on touch and while the row has focus. */
  revealActions?: boolean;
  as?: React.ElementType;
}
export const ListItem: React.ForwardRefExoticComponent<WithMode<Native<HTMLElement, ListItemOwn>>>;

export interface SegmentOption { value: string; label?: React.ReactNode; /** Icon name from @matita/icons. */ icon?: string }
export interface SegmentedControlOwn extends Omit<Base<HTMLDivElement>, 'children'> {
  options?: Array<string | SegmentOption>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  size?: 'sm' | 'md';
  disabled?: boolean;
  /** Posts the chosen value in a hidden input. */
  name?: string;
}
/** One choice out of a few (a radiogroup). Name it with `aria-label` or `aria-labelledby`. Arrows move and select. For switching panels use Tabs. */
export const SegmentedControl: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, SegmentedControlOwn>>>;

/** What Calendar and DatePicker share. Dates are ISO strings, 'YYYY-MM-DD', so no time zone can move them. */
export interface DateLimits {
  /** First and last day that can be picked, 'YYYY-MM-DD'. */
  min?: string;
  max?: string;
  /** true for a day that cannot be picked. */
  disabledDates?: (date: string) => boolean;
  /** Language and region (BCP 47): names, order of day and month, first day of the week. Default 'en'. */
  locale?: string;
  /** Accessible names of the month arrows. Defaults 'Previous month' and 'Next month'. */
  previousLabel?: string;
  nextLabel?: string;
}
export interface CalendarOwn extends Omit<Base<HTMLDivElement>, 'children'>, DateLimits {
  value?: string | null;
  defaultValue?: string;
  onChange?: (date: string) => void;
  /** The month on view, 'YYYY-MM', when you control it. */
  month?: string;
  /** The month to start on when there is no value. Default: the current one. */
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  /** Focus the chosen day (or today) when the calendar appears. Default false. */
  autoFocus?: boolean;
}
/** A month to pick one day from. Name it with `aria-label` or `aria-labelledby`. */
export const Calendar: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, CalendarOwn>>>;

export interface DatePickerOwn extends Omit<InputOwn, 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'type' | 'icon' | 'suffix'>, DateLimits {
  value?: string | null;
  defaultValue?: string;
  /** null when the field is empty or holds something that cannot be used. */
  onChange?: (date: string | null) => void;
  /** Posts the date as 'YYYY-MM-DD' in a hidden input. */
  name?: string;
  /** Name of the calendar and, with the chosen date after it, of the button that opens it. Default 'Choose date'. */
  openLabel?: string;
  /** Shown for text that is no date. Default 'This is not a date'. */
  invalidMessage?: string;
  /** Shown for a day outside min and max or in disabledDates. Default 'This day is not available'. */
  unavailableMessage?: string;
}
/** A date to type or to pick. The ref and the other attributes go on the text field; className and style on the outer box. */
export const DatePicker: React.ForwardRefExoticComponent<WithMode<DatePickerOwn> & React.RefAttributes<HTMLInputElement>>;

export interface TimeSlot {
  /** '19:30' is written as the locale does. */
  value: string;
  /** Shown instead of the formatted value. */
  label?: React.ReactNode;
  /** Taken: struck through, dashed and skipped by the arrows. */
  disabled?: boolean;
  /** A second line, such as 'Full' or '2 left'. */
  hint?: React.ReactNode;
}
export interface TimeSlotListOwn extends Omit<Base<HTMLDivElement>, 'children'> {
  slots?: TimeSlot[];
  value?: string | null;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** A number of columns, or 'auto' (default) for as many as fit. */
  columns?: number | 'auto';
  /** Posts the chosen value in a hidden input. */
  name?: string;
  /** Default 'en'. */
  locale?: string;
}
/** Times to choose one from (a radiogroup). Name it with `aria-label` or `aria-labelledby`. */
export const TimeSlotList: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, TimeSlotListOwn>>>;

type Say<T> = string | ((x: T) => string);
export interface NumberInputOwn extends Omit<InputOwn, 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'type' | 'step'> {
  /** A number, or null for an empty field. */
  value?: number | null;
  defaultValue?: number;
  /** Called when the field is left or Enter is pressed: the number, or null when the field is empty or holds something that cannot be used. */
  onChange?: (value: number | null) => void;
  /** Language and region (BCP 47): decimal and thousands marks. Default 'en'. */
  locale?: string;
  min?: number;
  max?: number;
  /** The most decimals that can be typed. Default: any. */
  decimals?: number;
  /** Posts the number as plain digits ('1234.5') in a hidden input. */
  name?: string;
  /** Shown for text that is no number. Default 'This is not a number'. */
  invalidMessage?: string;
  /** Shown below `min`; a function gets min as the locale writes it. Default 'The lowest is …'. */
  minMessage?: Say<string>;
  /** Shown above `max`. Default 'The highest is …'. */
  maxMessage?: Say<string>;
  /** Shown for more than `decimals` decimals; a function gets `decimals`. Default 'Use at most n decimals' ('Use a whole number' for 0). */
  decimalsMessage?: Say<number>;
}
/** A number to type in a locale's way. The ref and the other attributes go on the text field (inputMode 'decimal'); className and style on the outer box. */
export const NumberInput: React.ForwardRefExoticComponent<WithMode<NumberInputOwn> & React.RefAttributes<HTMLInputElement>>;
export interface MoneyInputOwn extends Omit<NumberInputOwn, 'icon'> {
  /** ISO 4217 code. Default 'EUR'. Its symbol stands where the locale puts it. */
  currency?: string;
  /** Value, min and max as integers of the smallest unit (cents for EUR, yen for JPY). Default false. */
  minorUnits?: boolean;
  /** Default: the currency's own (2 for EUR, 0 for JPY), always shown. */
  decimals?: number;
}
/** An amount of money to type in a locale's way; the symbol or code may be typed or pasted with it. */
export const MoneyInput: React.ForwardRefExoticComponent<WithMode<MoneyInputOwn> & React.RefAttributes<HTMLInputElement>>;

export interface FileInputOwn extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'style' | 'className' | 'children'> {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  /** Error message (role=alert, linked by aria-describedby); also turns the box red. */
  error?: React.ReactNode;
  /** The chosen files, when you control them. */
  value?: File[];
  /** Every change: a pick, a drop, a remove. */
  onChange?: (files: File[]) => void;
  /** As on a native file input: '.pdf,image/*'. Dropped and picked files that do not match are turned away by name. */
  accept?: string;
  /** Several files; new picks are added to the list. Default false: a pick replaces the file. */
  multiple?: boolean;
  /** Largest file in bytes. */
  maxSize?: number;
  required?: boolean;
  /** Posts the files with the form, where the browser lets a script set them (all current ones do). */
  name?: string;
  /** For the file sizes. Default 'en'. */
  locale?: string;
  /** Defaults 'Choose file' / 'Choose files'. */
  chooseLabel?: string;
  /** Defaults 'or drop it here' / 'or drop them here'. */
  dropLabel?: string;
  /** Default 'No file chosen'. */
  emptyLabel?: string;
  /** Before the file's name on its remove button. Default 'Remove'. */
  removeLabel?: string;
  /** Name of the list. Default 'Chosen files'. */
  filesLabel?: string;
  /** Default 'This type of file is not accepted'. */
  typeMessage?: string;
  /** Default 'This file is too large'. */
  sizeMessage?: string;
  /** Applied to the wrapper. */
  className?: string;
  style?: React.CSSProperties;
}
/** Files to choose and list; it does not send them. The ref is the native <input type="file">. */
export const FileInput: React.ForwardRefExoticComponent<WithMode<FileInputOwn> & React.RefAttributes<HTMLInputElement>>;

/* ---- Navigation ---- */

export interface TabItem { id: string; label: React.ReactNode; count?: number; /** What the count counts, for screen readers only: 'dishes' makes the tab "Mains 3 dishes". */ countLabel?: string }
export interface TabsOwn extends Base<HTMLDivElement> {
  items?: Array<string | TabItem>;
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  variant?: 'underline' | 'segmented';
  numbered?: boolean;
  /** Tabs that do not fit go to more lines instead of scrolling sideways. Default false. */
  wrap?: boolean;
  /** Ties the tabs to their panels: tab ids become `<id>-tab-<tab id>` and each tab gets aria-controls `<id>-panel-<tab id>`. Give it when you render TabPanel. */
  id?: string;
}
/** Name the tablist with `aria-label` or `aria-labelledby`; other attributes go on it too. */
export const Tabs: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, TabsOwn>>>;

export interface TabPanelOwn extends Base<HTMLDivElement> {
  /** The `id` of the Tabs this panel belongs to. */
  tabs: string;
  /** The id of the tab that shows this panel. */
  for: string;
  /** Whether that tab is selected; an inactive panel is hidden. Default false. */
  active?: boolean;
}
/** The content of one tab (role=tabpanel, labelled by its tab). The active one is a tab stop. */
export const TabPanel: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, TabPanelOwn>>>;

export interface BreadcrumbItem { label: React.ReactNode; href?: string; onClick?: React.MouseEventHandler<HTMLAnchorElement> }
export interface BreadcrumbOwn extends Base<HTMLElement> {
  items?: BreadcrumbItem[];
  /** Name of the navigation landmark. Default "Breadcrumb". */
  label?: string;
}
export const Breadcrumb: React.ForwardRefExoticComponent<WithMode<Native<HTMLElement, BreadcrumbOwn>>>;

export interface PaginationOwn extends Base<HTMLElement> {
  page?: number;
  defaultPage?: number;
  /** Total number of pages. */
  count?: number;
  onChange?: (page: number) => void;
  /** Accessible name of the landmark. Default 'Pagination'; give each its own when a page has two. */
  label?: string;
  /** Accessible names of the arrows. Defaults 'Previous page' and 'Next page'. */
  previousLabel?: string;
  nextLabel?: string;
}
export const Pagination: React.ForwardRefExoticComponent<WithMode<PaginationOwn>>;

export interface NavItem {
  /** Without one the item is identified by its index, as a string. */
  id?: string;
  label: React.ReactNode;
  /** Icon name from @matita/icons. */
  icon?: string;
  /** With `href` the item is a link, without it a button. */
  href?: string;
  /** A short count or mark after the label. */
  badge?: React.ReactNode;
  disabled?: boolean;
}
/** What `renderLink` gets: spread it on your router's link. */
export type NavLinkProps = Pick<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'style' | 'aria-current' | 'onClick' | 'onMouseEnter' | 'onMouseLeave' | 'children'> & { href: string };
export interface NavOwn extends Omit<Base<HTMLElement>, 'children'> {
  items?: NavItem[];
  /** Id of the current item. */
  value?: string | null;
  defaultValue?: string;
  /** Runs on a plain click, before the browser follows the link; `event.preventDefault()` stops it. */
  onSelect?: (id: string, event: React.MouseEvent<HTMLElement>) => void;
  /** Default 'vertical'. */
  orientation?: 'vertical' | 'horizontal';
  /** 'auto' (default) follows the nav's own width: vertical is a list under 17rem and a grid when wider (2 columns, up to 4 from 30rem); horizontal is a row and a 2 column grid under 30rem. 'list' and 'grid' hold one shape. */
  compact?: 'auto' | 'grid' | 'list';
  /** Render an item that has `href` with your router's link: `({ href, ...props }) => <Link to={href} {...props} />`. */
  renderLink?: (props: NavLinkProps, item: NavItem) => React.ReactElement;
}
/** Navigation of a site or an app. The landmark needs a name: `aria-label` or `aria-labelledby`. */
export const Nav: React.ForwardRefExoticComponent<WithMode<Native<HTMLElement, NavOwn> & ({ 'aria-label': string } | { 'aria-labelledby': string })>>;

export type MenuItem =
  | { divider: true }
  | { heading: React.ReactNode }
  | { id?: string; label: React.ReactNode; icon?: string; shortcut?: string; disabled?: boolean; danger?: boolean };
export interface MenuOwn {
  items?: MenuItem[];
  onSelect?: (idOrLabel: any) => void;
  /** Without a trigger the menu is shown as a plain panel. */
  trigger?: React.ReactNode;
  align?: 'left' | 'right';
  open?: boolean;
  className?: string;
  style?: React.CSSProperties;
}
export const Menu: React.ForwardRefExoticComponent<WithMode<MenuOwn> & React.RefAttributes<HTMLDivElement>>;

export interface StepperOwn extends Base<HTMLOListElement> {
  steps?: Array<{ label: React.ReactNode; meta?: React.ReactNode }>;
  /** Index of the current step. */
  current?: number;
  /** 'auto' (default) is a row that gets smaller on narrow screens, and a column (with a line between the markers) when the container is under 30rem and there are more than 5 steps, or under 16.5rem. 'horizontal' and 'vertical' force one. */
  orientation?: 'auto' | 'horizontal' | 'vertical';
}
export const Stepper: React.ForwardRefExoticComponent<WithMode<StepperOwn>>;

/* ---- Disclosure ---- */

export interface CollapsibleOwn extends Base<HTMLDivElement> {
  /** The header; it is the button that opens and closes the section. */
  trigger: React.ReactNode;
  open?: boolean;
  /** Start open when uncontrolled. Default false. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}
export const Collapsible: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, CollapsibleOwn>>>;

/** Items without an `id` are identified by their index, as a string. */
export interface AccordionItem { id?: string; title: React.ReactNode; content: React.ReactNode; disabled?: boolean }
export interface AccordionBase extends Omit<Base<HTMLDivElement>, 'children'> {
  items?: AccordionItem[];
  /** Level of the heading around each header, 1 to 6. Default 3. */
  headingLevel?: number;
}
export type AccordionOwn =
  | (AccordionBase & { type?: 'single'; value?: string | null; defaultValue?: string | null; onChange?: (id: string | null) => void;
      /** Whether the open section can be closed again. Default true. */
      collapsible?: boolean })
  | (AccordionBase & { type: 'multiple'; value?: string[]; defaultValue?: string[]; onChange?: (ids: string[]) => void; collapsible?: never });
export const Accordion: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, AccordionOwn>>>;

/* ---- Data ---- */

export interface TableColumn<Row = any> {
  key: string;
  label?: React.ReactNode;
  align?: 'left' | 'center' | 'right';
  width?: number | string;
  /** Narrowest the column gets before the table scrolls sideways. */
  minWidth?: number | string;
  mono?: boolean;
  nowrap?: boolean;
  render?: (row: Row) => React.ReactNode;
}
export interface TableOwn<Row = any> extends Base<HTMLTableElement> {
  columns?: TableColumn<Row>[];
  rows?: Row[];
  /** Property that identifies a row. Default 'id'. */
  rowKey?: string;
  /** Narrowest the whole table gets before it scrolls sideways (e.g. 640). Words are never split, so columns stop at their longest word. */
  minWidth?: number | string;
  variant?: 'default' | 'schedule';
  activeKey?: string | number | null;
  onRowHover?: (key: string | number | null) => void;
  onRowClick?: (row: Row) => void;
  footer?: React.ReactNode[][];
  caption?: React.ReactNode;
  /** Name of the table when it has no caption. When the table scrolls sideways, the scrolling box is a tab stop with the same name. */
  'aria-label'?: string;
  'aria-labelledby'?: string;
}
export const Table: React.ForwardRefExoticComponent<WithMode<TableOwn>>;

/* ---- Feedback ---- */

export interface DialogOwn extends Base<HTMLDivElement> {
  /** Default true. */
  open?: boolean;
  onClose?: () => void;
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  /** Level of the title's heading, 1 to 6. Default 3. */
  headingLevel?: number;
  /** One line under the title, read by a screen reader together with it when the dialog opens. */
  description?: React.ReactNode;
  /** Name of a dialog without a title. */
  'aria-label'?: string;
  /** Id of your own describing element, instead of `description`. */
  'aria-describedby'?: string;
  footer?: React.ReactNode;
  width?: number | string;
  /** Render the panel in place, without the page overlay. */
  inline?: boolean;
  marks?: boolean;
  /** Accessible name and tooltip of the close button. Default 'Close'. */
  closeLabel?: string;
}
export const Dialog: React.ForwardRefExoticComponent<WithMode<DialogOwn>>;

export interface AlertOwn extends Base<HTMLDivElement> {
  /** Default 'info'. error (alias: danger) and warning are role="alert"; info and success are role="status". */
  variant?: 'info' | 'success' | 'warning' | 'error' | 'danger';
  /** The kind, said to screen readers before the message. Default 'Information', 'Success', 'Warning' or 'Error' after the variant. */
  variantLabel?: string;
  title?: React.ReactNode;
  /** Icon name from @matita/icons; default follows the variant. */
  icon?: string;
  /** Adds a dismiss button; the app removes the Alert (and should move focus somewhere sensible). */
  onDismiss?: () => void;
  /** Accessible name of the dismiss button. Default 'Dismiss'. */
  dismissLabel?: string;
  /** Controls under the text, such as Buttons. */
  action?: React.ReactNode;
}
export const Alert: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, AlertOwn>>>;

export interface ToastOwn extends Base<HTMLDivElement> {
  /** Default 'info'. danger and warning are role="alert", the others role="status". */
  tone?: 'info' | 'success' | 'warning' | 'danger';
  title?: React.ReactNode;
  action?: React.ReactNode;
  onClose?: () => void;
  /** Accessible name of the dismiss button. Default 'Dismiss'. */
  dismissLabel?: string;
}
export const Toast: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, ToastOwn>>>;

export interface ToastOptions {
  /** Default 'info'. danger and warning are read at once, the others when the screen reader pauses. */
  tone?: 'info' | 'success' | 'warning' | 'danger';
  title?: React.ReactNode;
  children?: React.ReactNode;
  /** Milliseconds on screen. Default 5000; 0 keeps it until it is dismissed. The clock stops under the pointer, with focus inside, and while the page is hidden. */
  duration?: number;
  /** A control in the toast. A function gets `dismiss` for this toast. */
  action?: React.ReactNode | ((dismiss: () => void) => React.ReactNode);
}
export interface ToastApi {
  /** Show a toast; returns its id. */
  show(toast: ToastOptions): string;
  dismiss(id: string): void;
}
/** Show toasts from code. Needs a MatitaProvider above it, with one ToastRegion inside it. */
export function useToast(): ToastApi;

export interface ToastRegionOwn extends Omit<Base<HTMLDivElement>, 'children'> {
  /** Default 'bottom-right'. */
  position?: 'top' | 'top-left' | 'top-right' | 'bottom' | 'bottom-left' | 'bottom-right';
  /** How many are on screen at once; the others wait their turn. Default 3. */
  max?: number;
  /** Name of the region. Default 'Notifications'. */
  label?: string;
  /** Accessible name of the dismiss buttons. Default 'Dismiss'. */
  dismissLabel?: string;
}
/** Where the toasts of `useToast()` appear. Put one inside MatitaProvider. */
export const ToastRegion: React.ForwardRefExoticComponent<WithMode<Native<HTMLDivElement, ToastRegionOwn>>>;

export interface TooltipOwn { content?: React.ReactNode; side?: 'top' | 'bottom'; open?: boolean; className?: string; ref?: React.Ref<HTMLSpanElement>; children?: React.ReactNode }
export const Tooltip: React.ForwardRefExoticComponent<WithMode<TooltipOwn>>;

/* ---- Drafting ---- */

export interface FrameOwn extends Base<HTMLElement> {
  label?: React.ReactNode;
  meta?: React.ReactNode;
  marks?: boolean;
  dashed?: boolean;
  hatch?: boolean;
  padding?: number | string;
  tone?: 'ink' | 'blue';
}
export const Frame: React.ForwardRefExoticComponent<WithMode<FrameOwn>>;

export interface GridRailsOwn extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>, Base<HTMLDivElement> {
  grid?: 'none' | 'cells' | 'dots';
  maxWidth?: number | string;
  rails?: boolean;
  /** Number of column guides to show. */
  columns?: number;
}
export const GridRails: React.ForwardRefExoticComponent<WithMode<GridRailsOwn>>;

export interface CornerMarksProps {
  variant?: 'cross' | 'corner';
  size?: number;
  color?: string;
  offset?: number;
  dashed?: boolean;
  overshoot?: 'all' | 'top-left';
}
export const CornerMarks: React.ComponentType<WithMode<CornerMarksProps>>;

export interface HatchOwn extends Base<HTMLDivElement> {
  pattern?: 'diagonal' | 'dense' | 'cross' | 'blue' | 'grid' | 'dots' | 'earth' | 'gravel' | 'poche';
  ratio?: number | string;
  height?: number | string;
  label?: React.ReactNode;
  bordered?: boolean;
}
export const Hatch: React.ForwardRefExoticComponent<WithMode<HatchOwn>>;

export interface SectionLabelOwn extends Base<HTMLDivElement> {
  index?: React.ReactNode;
  rule?: boolean;
  tone?: 'muted' | 'accent' | 'ink';
}
export const SectionLabel: React.ForwardRefExoticComponent<WithMode<SectionLabelOwn>>;

export interface DimensionOwn { label?: React.ReactNode; tone?: Tone; orientation?: 'horizontal' | 'vertical'; length?: number | string; className?: string; style?: React.CSSProperties; ref?: React.Ref<HTMLDivElement> }
export const Dimension: React.ForwardRefExoticComponent<WithMode<DimensionOwn>>;

export interface CalloutOwn extends Base<HTMLDivElement> { n?: React.ReactNode; title?: React.ReactNode; tone?: Tone; leader?: boolean }
export const Callout: React.ForwardRefExoticComponent<WithMode<CalloutOwn>>;

export interface DividerOwn { variant?: 'solid' | 'dashed' | 'strong'; label?: React.ReactNode; className?: string; style?: React.CSSProperties; ref?: React.Ref<HTMLDivElement> }
export const Divider: React.ForwardRefExoticComponent<WithMode<DividerOwn>>;

export interface SheetOwn extends Base<HTMLDivElement> { zones?: [number, number]; inset?: number; padding?: number }
export const Sheet: React.ForwardRefExoticComponent<WithMode<SheetOwn>>;

export interface TitleBlockField { label: React.ReactNode; value: React.ReactNode; size?: 'big'; full?: boolean }
export interface TitleBlockOwn { project?: React.ReactNode; subtitle?: React.ReactNode; fields?: TitleBlockField[]; revisions?: React.ReactNode[][]; /** Accessible name. Default 'Title block'. */ label?: string; /** Default 'Project'. */ projectLabel?: React.ReactNode; /** Default 'Revisions'. */ revisionsLabel?: React.ReactNode; className?: string; style?: React.CSSProperties; ref?: React.Ref<HTMLElement> }
export const TitleBlock: React.ForwardRefExoticComponent<WithMode<TitleBlockOwn>>;

export interface ViewTitleOwn { number?: React.ReactNode; title?: React.ReactNode; scale?: React.ReactNode; className?: string; style?: React.CSSProperties; ref?: React.Ref<HTMLDivElement> }
export const ViewTitle: React.ForwardRefExoticComponent<WithMode<ViewTitleOwn>>;

export interface ScaleBarOwn { segments?: number; unit?: string; ratio?: string; segmentWidth?: number; /** Replaces the whole English name ('Scale bar, 0 to 5 M at 1:100'). */ 'aria-label'?: string; className?: string; style?: React.CSSProperties; ref?: React.Ref<SVGSVGElement> }
export const ScaleBar: React.ForwardRefExoticComponent<WithMode<ScaleBarOwn>>;

export interface NorthArrowOwn { size?: number; rotation?: number; label?: string; /** Replaces the whole English name ('North arrow, rotated 30°'). */ 'aria-label'?: string; className?: string; style?: React.CSSProperties; ref?: React.Ref<SVGSVGElement> }
export const NorthArrow: React.ForwardRefExoticComponent<WithMode<NorthArrowOwn>>;

export interface LevelMarkerOwn { value?: React.ReactNode; label?: React.ReactNode; length?: number; tone?: 'ink' | 'blue'; className?: string; style?: React.CSSProperties; ref?: React.Ref<HTMLDivElement> }
export const LevelMarker: React.ForwardRefExoticComponent<WithMode<LevelMarkerOwn>>;

export interface DraftProgressOwn { /** 0 to 1. */ value?: number; label?: string; stage?: string; /** Shown after the label at 1. Default 'complete'. */ completeLabel?: string; className?: string; style?: React.CSSProperties; ref?: React.Ref<HTMLDivElement> }
export const DraftProgress: React.ForwardRefExoticComponent<WithMode<DraftProgressOwn>>;

export interface PencilModeProps { enabled?: boolean; className?: string; style?: React.CSSProperties; children?: React.ReactNode }
export const PencilMode: React.ComponentType<PencilModeProps>;

/* ---- Layout ---- */

/** A step of the spacing scale (--space-0 to --space-11), or any CSS length as a string. */
export type Space = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | (string & {});
type Align = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
type Justify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

export interface StackOwn extends Omit<React.HTMLAttributes<HTMLElement>, 'children'>, Base<HTMLElement> {
  as?: React.ElementType;
  /** Direction of the stack. Default 'vertical'. */
  orientation?: 'vertical' | 'horizontal';
  /** Reverse the visual order of the children. */
  reverse?: boolean;
  /** Go to a new line when out of room. Default false. */
  wrap?: boolean;
  /** Space between children. Default 5 (16px). */
  gap?: Space;
  align?: Align;
  justify?: Justify;
  /** Draw a line between the children. */
  divided?: boolean;
}
export const Stack: React.ForwardRefExoticComponent<WithMode<StackOwn>>;

export interface RowOwn extends Omit<StackOwn, 'orientation'> {
  /** Go to a new line when out of room. Default true, false when `divided`. */
  wrap?: boolean;
  /** Become a stack when the row itself is under 30rem wide. */
  collapse?: boolean;
}
export const Row: React.ForwardRefExoticComponent<WithMode<RowOwn>>;

export interface ColumnOwn extends Omit<React.HTMLAttributes<HTMLElement>, 'children'>, Base<HTMLElement> {
  as?: React.ElementType;
  /** Width out of 12. Without `span` or `width`, columns share the row equally. */
  span?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  /** A fixed width; a number is pixels. */
  width?: number | string;
  /** Narrowest the column gets before it wraps to a new line. */
  minWidth?: number | string;
  /** Space between the column's own children. Default 5. */
  gap?: Space;
}
export const Column: React.ForwardRefExoticComponent<WithMode<ColumnOwn>>;

export interface LayoutOwn extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>, Base<HTMLDivElement> {
  header?: React.ReactNode;
  sidebar?: React.ReactNode;
  footer?: React.ReactNode;
  /** Default 240 (pixels). */
  sidebarWidth?: number | string;
  sidebarSide?: 'left' | 'right';
  /** Accessible name of the sidebar. */
  sidebarLabel?: string;
  /** Id of the content element, the target of a SkipLink. Default 'main'. The content takes focus when a skip link lands on it. */
  contentId?: string;
  /** Element around the content. Default 'main'; use 'div' for a shell inside a page that already has one. */
  contentAs?: React.ElementType;
  /** Padding of every region. */
  padding?: Space;
  /** Draw lines between the regions. Default true. */
  divided?: boolean;
}
export const Layout: React.ForwardRefExoticComponent<WithMode<LayoutOwn>>;

/* ---- Accessibility helpers ---- */

export interface SkipLinkOwn extends Base<HTMLAnchorElement> {
  /** `#` and the id of the content. Default '#main' (what Layout's content has). */
  href?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}
/** Out of sight until it takes focus, then shown top-left. Put it first in the page; the target takes focus when it is used. */
export const SkipLink: React.ForwardRefExoticComponent<WithMode<Native<HTMLAnchorElement, SkipLinkOwn>>>;

export interface VisuallyHiddenOwn extends Base<HTMLElement> { as?: React.ElementType }
/** Text read by screen readers that takes no room and is not seen. */
export const VisuallyHidden: React.ForwardRefExoticComponent<WithMode<Native<HTMLElement, VisuallyHiddenOwn>>>;
