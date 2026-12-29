# Changelog

Changes to `@matita/ui`. While the package is on 0.x, a minor version adds components or changes an API and a patch fixes things.

## 0.4.0 — unreleased

3 new components (60 in total): `NumberInput`, `MoneyInput` and `FileInput`.

- **Added:** `NumberInput`, a number typed the way `locale` writes it, and `MoneyInput`, an amount in a `currency`, with its symbol where the locale puts it and, with `minorUnits`, a value in cents. They read what is typed when the field is left or Enter is pressed, never while it is typed; text that is no number, outside `min` and `max` or with too many decimals stays with a message, and the value is `null` until it is put right.
- **Added:** `FileInput`, files to choose with the native file input underneath, or to drop on the box: listed by name and size, each with a remove button, with `accept`, `multiple`, `maxSize` and every word replaceable. It does not send files.

## 0.3.0 — 2026-12-25

7 new components (57 in total): `Collapsible`, `Accordion`, `Nav`, `ToastRegion` with `useToast()`, `Calendar`, `DatePicker` and `TimeSlotList`. All the built-in English can now be replaced, and links, dialogs, tables and toasts say more to screen readers.

### Check before upgrading

- **`Toast` with tone `danger` or `warning` is now `role="alert"`** (it was `role="status"`): screen readers interrupt to read it, and a test that looks for `status` must look for `alert`. Pass `role="status"` to keep the old way.
- **A `Button` with `target="_blank"` has more in its name.** It ends in "(opens in a new tab)" for screen readers, so a test that finds the link by its exact name needs the new one. Set `newTabLabel` in your language, or `''` to drop it.
- **TypeScript rejects `target`, `rel` and `download` on a `Button` without `href`.** They did nothing there; remove them.

### Changes

- **Added:** `Collapsible` (one section that opens and closes) and `Accordion` (a stack of them, one open at a time or several, with arrow, Home and End keys between the headers, each in a heading of `headingLevel`, 3 by default).
- **Added:** `Nav`, the navigation of a site or an app: a landmark with links or buttons, the current one filled and marked `aria-current="page"`. It is a list in a sidebar and a grid of two to four columns when it sits across the page. `renderLink` takes a router's link.
- **Added:** `ToastRegion` and `useToast()`: `show({ tone, title, children, duration, action })` and `dismiss(id)` from any handler. Toasts stack (three at once, the rest wait), go away after 5 seconds, and the clock stops on hover, on focus and while the page is hidden.
- **Added:** `Calendar`, a month to pick a day from, with the whole grid on the keyboard; `DatePicker`, a field to type a date in or pick it from a `Calendar`; and `TimeSlotList`, times to choose one from. Names, order and first day of the week follow `locale`; values are `YYYY-MM-DD` and `HH:MM` strings.
- **Added:** `Dialog` `description` (read with the title when it opens), `headingLevel`, `aria-label` and `aria-describedby`; `Table` `aria-label` and `aria-labelledby`; `countLabel` on a `Tabs` item, the unit of its count for screen readers; `Toast` passes other attributes to its root.
- **Added:** a `Button` with `href` takes `target`, `rel`, `download` and the other link attributes in its types. With `target="_blank"` it gets `rel="noopener noreferrer"` unless you pass a `rel`, and tells a screen reader "(opens in a new tab)" (`newTabLabel` changes the words, `''` drops them). TypeScript now rejects `target`, `rel` and `download` without `href`.
- **Added:** the rest of the built-in English can be replaced: `Pagination` `label`, `previousLabel`, `nextLabel`; `Tweaks` `labels`; `TitleBlock` `label`, `projectLabel`, `revisionsLabel`; `DraftProgress` `completeLabel`; `aria-label` on `NorthArrow` and `ScaleBar`. The defaults are unchanged.
- **Changed:** a `Toast` with tone `danger` or `warning` is `role="alert"`, like `Alert` (it was always `role="status"`). Pass `role` to choose.
- **Fixed:** `SkipLink` no longer changes the address, which broke apps that route by the hash.
- **Fixed:** a `Table` that scrolls sideways can be scrolled with the keyboard in every browser: its box is a tab stop while it scrolls.
- **Fixed:** the dismiss button of `Toast` is 44px on touch screens.
- **Fixed:** the buttons of `Pagination` and `Menu` sent a surrounding form.
- **Fixed:** a disabled `Button` link kept its `target`, `rel` and `download`.
- **Fixed:** `Menu`, `Select`, `Pagination` and `Stepper` no longer log a `useLayoutEffect` warning when rendered on the server with React 18. The markup and the browser behaviour are unchanged.
- **Fixed:** the hover background of `Menu` items was a flat grey box in Hand: Sketchy and in pencil mode. It is now drawn as hand-hatched shading, like `Button` and `IconButton` in the `ghost` variant.

## 0.2.0 — 2026-12-21

15 new components (50 in total): layout, form, data and message building blocks, plus better names, contrast and keyboard support for the ones from 0.1.0. Read "Check before upgrading" first: a few defaults changed.

### Highlights

- **`Tag` with `onClick` is a button.** It takes Tab, Enter and Space and shows the focus ring (it was a span with a mouse-only hover look); `disabled` turns it off. A `Tag` with `onClick` and `onRemove` is now a span holding two buttons (the label and the remove control), so `querySelector('button')` finds the label first; there your `aria-*` props (`aria-pressed`, `aria-label`, ...) go to the label button and the other props stay on the span. The remove button's hit area is 24x24 px (the x is still drawn at 12px and the tag keeps its size). A `Tag` without `onClick` is otherwise unchanged.
- **`Stat` keeps its figure whole (new).** The icon sits in the top right corner, and the figure does not break inside a formatted number or between a currency and its amount: in a narrow tile it takes a smaller size, and shows its full text as the title if even that is not enough. The label wraps at its words. In a row that sizes tiles from their content no tile gets narrower than 6rem plus its padding.
- **`SegmentedControl` shows when it scrolls (new).** A row wider than its space fades its edges where more segments are hidden, and the selected segment is scrolled into view, smoothly unless reduced motion is asked for, until the user scrolls the row by hand.

### Check before upgrading

- **Field borders are stronger.** `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `SegmentedControl` and segmented `Tabs` draw their outline with the new token `--line-field` (at least 3:1 against the field and the page in ink, pencil and blueprint; it was 1.6:1 and 2.2:1). Dividers, cards and tables keep `--line-1`. If you restyle fields with `--line-1`, set `--line-field` as well; a screenshot test of a form will differ.
- **`Input` is now wrapped in a `<div>`, and only its label text is a `<label>`.** `className` and `style` go to the same outer box; a selector that expected that box to be a `label` needs updating. Hint, error and suffix are no longer part of the field's name (they were read twice); they are its description, so a test that queried the field by label plus hint or suffix text must use the label alone.
- **`Button` and `IconButton` are now `type="button"`** unless you say otherwise. A form that relied on one of them to send it stops doing so, on click and on Enter in a field: add `type="submit"` to that button. (A `Button` with `href` is still a plain link.)
- **A plain `<input>` or `<select>` of your own inside `.m-root` now shows the 2px focus outline.** The stylesheet used to remove it. `Input`, `Textarea` and `Select` look as before.
- **`Badge` `success` and `warning` text is darker** in ink and pencil. They use the new tokens `--green-600` and `--amber-600`: if you themed these tones through `--green-500` or `--amber-500`, set the new tokens too.

### Changes

- **Fixed:** the outline of `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `SegmentedControl` and segmented `Tabs` is at least 3:1 (WCAG 1.4.11): token `--line-field`; pencil draws field boxes with the `field` modifier.
- **Added:** `Breadcrumb` `label` names its landmark (default "Breadcrumb"); it also passes `aria-*` and other props to the `nav`.
- **Fixed:** `Input`'s suffix, and the number and `count` in `Tabs`, were about 3:1. They now use the muted text colour, or the selected segment's own colour.
- **Fixed:** the `Toast` dismiss button was 18x18 px; it is 24x24.
- **Added:** layout components `Layout` (header, sidebar, content, footer), `Stack`, `Row` and `Column`, with spacing-scale gaps, hand-drawn dividers and collapse by their own width.
- **Added:** translatable built-in words, with the same English defaults as before: `Dialog` `closeLabel`, `Toast` `dismissLabel`, `Alert` `variantLabel` (the kind read before the message).
- **Added:** `Select` takes `hint`, `error` (`aria-invalid`, `role="alert"`, red field) and `required`, like `Input` and `Textarea`. `id`, `aria-*`, `data-*` and handlers reach its button; your `aria-describedby` is kept beside the message.
- **Added:** `Tabs` `wrap`: tabs that do not fit go to more lines instead of scrolling.
- **Added:** `IconButton` declares `type`; `Alert` accepts `danger` as another name for `error`; `--text-placeholder` token.
- **Fixed:** the placeholders of `Input` and `Textarea` used the browser's grey (under 2:1 on blueprint). They now use `--text-placeholder`, at least 4.5:1 in every mode; a placeholder rule of your own still wins. A plain `<input>` of yours keeps the browser's colour.
- **Fixed:** a range slider (the `Tweaks` line weight) had no focus ring.
- **Fixed:** in pencil and with a drawn hand, `Tabs` that fit took their own drawn lines for overflow: a tab was faded out and the underline of the selected one could be missing. `Tabs` and `SegmentedControl` are now scroll boxes only when their items do not fit, which also stops them clipping focus rings; a tab in a scrolling row has its ring inside.
- **Fixed:** `Table` showed stray scrollbars in pencil and with a drawn hand. The drawn lines now stop at the table's edge; menus and lists opened in a cell behave as in ink.
- **Fixed:** `Badge` `success` and `warning` text was under 4.5:1 on its tint in ink (3.7, 3.1) and pencil (4.2, 3.7); now 5.6 or more.
- **Fixed:** `Toast`'s dismiss button could send a surrounding form.
- **Added:** `Textarea` (a multi-line field like `Input`: `label`, `hint`, `error`, `invalid`, `required`, `rows`, `maxLength` with an "n/max" counter that belongs to the field's description, optional `autoSize` with `maxRows`, `size="sm"` starts at two rows) and `Alert` (an inline, persistent message: `info`, `success`, `warning`, `error`, optional `title`, `icon`, `action` and `onDismiss`). `Alert` is `role="alert"` for `error` and `warning` and `role="status"` for `info` and `success`; the variant is also said in words for screen readers, not by colour alone. Like any live region it is announced when it changes after it is on the page, so one that is already in the page on first render, or mounts already filled, may not be read out: render it after the event, or move focus to it.
- **Added:** `Stat` (label, figure, change with an arrow and words), `List` and `ListItem` (rows with a leading control, content, meta and actions), `EmptyState`, `PageHeader` (eyebrow, heading, description, actions), `SegmentedControl` (one choice out of a few, as a radiogroup), `TabPanel` (give `Tabs` an `id` and the panels the same id in `tabs`: tabs and panels are then paired by `aria-controls` and `aria-labelledby`; `Tabs` also takes `aria-label`), `SkipLink` and `VisuallyHidden`. `EmptyState` `live` sets `role="status"`: changes to a region that is already on the page are announced, one that mounts already filled may not be.
- **Changed:** every `Layout` now puts `id="main"` (set `contentId` to change it) and `tabindex="-1"` on its content element, the target of a skip link. Two Layouts on one page would repeat the id: give one of them a `contentId`.
- **Fixed:** `Checkbox`, `Switch` and `Radio` had no accessible name: the box is now named by its label text, or by `aria-label` / `aria-labelledby`. They, `Card` and `Tag` pass `aria-*`, `id`, `data-*` and handlers on (to the focusable box, the radiogroup and the root); your `onMouseEnter` / `onMouseLeave` on `Card` and `Tag` run alongside the hover drawing. `Checkbox`, `Switch` and `Radio` also take `invalid` and `required`, and `name` posts a hidden input in a form (when checked or on, for `Checkbox` and `Switch`).
- **CI:** the build and tests now run against `@matita/icons` 0.8.0 (the peer range is unchanged, `>=0.4.0 <1`) and also against React 19 (the required `test` check is unchanged). Peer range stays `react >=18`.
- **Fixed:** the hover background of `Button` and `IconButton` in the `ghost` variant was a flat grey box in Hand: Sketchy and in pencil mode. It is now drawn as hand-hatched shading like `Badge`.
- **Fixed:** `Select`'s open list was exactly as wide as the field, so in a narrow field options broke into a few characters per line. It is now at least as wide as the field and grows to fit its options (capped at 480px, then wrapping), and stays inside the viewport.

## 0.1.0 — 2026-11-04

First public release: 35 components in three modes (ink, pencil, blueprint).

- **Core:** Button, IconButton, Badge, Tag, Card, Icon, Divider
- **Forms:** Input, Select, Checkbox, Radio, Switch
- **Navigation:** Tabs, Breadcrumb, Pagination, Menu, Stepper
- **Data and feedback:** Table, Dialog, Toast, Tooltip
- **Drafting:** Frame, GridRails, CornerMarks, Hatch, SectionLabel, Dimension, Callout, Sheet, TitleBlock, ViewTitle, ScaleBar, NorthArrow, LevelMarker, DraftProgress

Also in this release:

- `MatitaProvider`, `useMatita`, `Scope` and `Tweaks` for mode, grid, hand, roughness and line weight.
- TypeScript types, `className` and `ref` on every component.
- Focus ring in every mode, keyboard support and ARIA for forms, tabs, dialog and menu.
- Responsive from 320px: containers never overflow, tables and tabs scroll, pagination and stepper adapt, menus and select lists stay on screen, 44px hit areas on touch screens.
- `Select` is a custom listbox, and its `onChange` receives the value.
