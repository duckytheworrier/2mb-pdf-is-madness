---
name: Featherweight PDF
description: A native Figma UI3 plugin panel that exports selected frames to one small PDF with real text.
colors:
  bg: "#ffffff"
  bg-secondary: "#f5f5f5"
  bg-hover: "#f5f5f5"
  bg-pressed: "#e6e6e6"
  bg-selected: "#e5f4ff"
  bg-brand: "#0d99ff"
  bg-brand-hover: "#007be5"
  bg-brand-pressed: "#0768cf"
  bg-disabled: "#d9d9d9"
  bg-warning: "#fff1c2"
  bg-danger: "#ffe2e0"
  text: "#000000e5"
  text-secondary: "#00000080"
  text-tertiary: "#0000004d"
  text-onbrand: "#ffffff"
  text-disabled: "#0000004d"
  icon: "#000000e5"
  icon-secondary: "#00000080"
  icon-tertiary: "#0000004d"
  icon-warning: "#f7a400"
  icon-danger: "#f24822"
  icon-success: "#14ae5c"
  border: "#e6e6e6"
  border-selected: "#0d99ff"
typography:
  title:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: "16px"
    letterSpacing: "0.005em"
  body:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: "16px"
    letterSpacing: "0.005em"
  label:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: "16px"
    letterSpacing: "0.005em"
    fontFeature: "tnum"
rounded:
  track: "2px"
  segment: "4px"
  control: "5px"
  full: "50%"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  pad: "16px"
  control: "24px"
  row: "32px"
components:
  button-primary:
    backgroundColor: "{colors.bg-brand}"
    textColor: "{colors.text-onbrand}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: "32px"
    width: "100%"
  button-primary-hover:
    backgroundColor: "{colors.bg-brand-hover}"
  button-primary-pressed:
    backgroundColor: "{colors.bg-brand-pressed}"
  button-primary-disabled:
    backgroundColor: "{colors.bg-disabled}"
    textColor: "{colors.text-disabled}"
  button-text:
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.control}"
    height: "{spacing.control}"
    padding: "0 8px"
  button-text-hover:
    backgroundColor: "{colors.bg-hover}"
    textColor: "{colors.text}"
  segmented:
    backgroundColor: "{colors.bg-secondary}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.control}"
    height: "{spacing.control}"
    padding: "1px"
  segmented-selected:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.segment}"
  input:
    backgroundColor: "{colors.bg-secondary}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    height: "{spacing.control}"
    padding: "0 8px"
  input-focus:
    backgroundColor: "{colors.bg}"
  page-row:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    height: "{spacing.row}"
    padding: "0 8px 0 4px"
  page-row-hover:
    backgroundColor: "{colors.bg-hover}"
  notice-warning:
    backgroundColor: "{colors.bg-warning}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "8px"
  notice-danger:
    backgroundColor: "{colors.bg-danger}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "8px"
  result:
    backgroundColor: "{colors.bg-secondary}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "8px"
---

# Design System: Featherweight PDF

## Overview

**Creative North Star: "The Borrowed Panel"**

This system is Figma UI3, borrowed whole. Every color is an alias of a Figma theme variable (`--figma-color-*`, injected by `themeColors: true`), so light and dark themes come from Figma itself; the hex values in the frontmatter are Figma's light-theme fallbacks, used only when the panel renders outside Figma. Sizes, radii and control patterns follow UI3: 11/16 Inter, 24px controls, 32px rows, 5px corners, hairline section dividers. The panel should be indistinguishable in kind from Figma's own right sidebar.

Density is Figma-dense. The panel is a fixed 300px wide and resizes its height to its content between 160px and 640px. Settings scroll inside; the footer (notices, result, progress, primary action) never scrolls away. There are no cards, no hero, no decorative color, and no illustration. Personality lives only in small details: the size readout, the grip that appears on hover, the 200ms arrival of the result.

**Key Characteristics:**
- Every color token aliases a Figma theme variable; nothing is themed by the plugin itself.
- One type size (11px) and line height (16px); hierarchy comes from weight and color, never size.
- Brand blue is reserved for the primary action, progress, selection and focus.
- Flat surfaces separated by 1px hairlines; shadow appears only on a row being dragged.
- Footer pinned; settings scroll.

## Colors

A neutral, theme-owned palette with one functional blue and three status hues, all inherited from Figma.

### Primary
- **Figma Blue** (`bg-brand`, `border-selected`): the Export button fill, the progress bar, the focus ring, the text-input caret and focused border. Hover and pressed steps (`bg-brand-hover`, `bg-brand-pressed`) darken it for the primary button only.
- **Selection Wash** (`bg-selected`): text selection highlight.

### Neutral
- **Panel White** (`bg`): the panel ground, page rows at rest, the selected segment and the focused input.
- **Control Gray** (`bg-secondary`): segmented-control trough, text-input fill, result readout fill.
- **Hover Gray / Pressed Gray** (`bg-hover`, `bg-pressed`): hover and pressed fills for rows and text buttons; Pressed Gray also forms the empty part of slider and progress tracks.
- **Ink** (`text`, `icon`): primary text and icons.
- **Secondary Ink** (`text-secondary`, `icon-secondary`): field labels, counts, page numbers, dimensions, hints, unselected segments, notice detail lines, the filled part of the quality slider.
- **Tertiary Ink** (`text-tertiary`, `icon-tertiary`): placeholders, drag grips at rest, scrollbar thumbs.
- **Hairline** (`border`): section dividers, the selected segment's edge, input hover border, the empty state's dashed outline.

### Status
- **Warning Amber** (`bg-warning`, `icon-warning`): the non-Inter-text notice and an over-budget result icon.
- **Danger Red** (`bg-danger`, `icon-danger`): error notices.
- **Success Green** (`icon-success`): the result checkmark when the file is done.

### Named Rules
**The Borrowed Palette Rule.** Every color is declared as `var(--figma-color-<name>, <light fallback>)`. Never introduce a color Figma does not supply; the one literal is the slider thumb's white, which matches Figma's own slider.

**The Blue Means Act Rule.** Brand blue marks the primary action, progress, selection and focus. It never decorates, labels or fills a section.

## Typography

**Body Font:** Inter, bundled as "Panel Inter" (with Inter, system-ui, -apple-system, Segoe UI, sans-serif)

**Character:** Figma's own UI voice: one face, one size, small and exact. Numbers use tabular figures so sizes, counts and dimensions do not jitter.

### Hierarchy
- **Title** (600, 11px, 16px): section headings ("Pages", "Background image", "File name"). Figma uses 550; the bundled static fonts have no 550, so 600 is the shipped weight.
- **Body** (400, 11px, 16px, 0.005em): everything else: rows, labels, hints, notice copy.
- **Label** (500, 11px, 16px): emphasis inside components: the primary button, the selected segment, the empty-state and notice lead lines, the result file name. Numeric readouts use `tabular-nums`; the result size steps up to 600.

### Named Rules
**The One Size Rule.** All text is 11px/16px. Hierarchy is weight (400/500/600) and color (text, secondary, tertiary). Never add a larger size.

## Layout

A single 300px column. Horizontal inset is 16px (`pad`) for fields, headers, hints and the footer; the page list insets 8px so its hover fills sit inside the column. Sections stack with 8px top / 12px bottom padding and a 1px hairline beneath. Section headers are 32px rows with a right-side slot for a text button ("Reset order").

Fields are a two-column grid: a 72px label column and a flexible control column with 8px gap, each row at least 32px tall. Controls are 24px tall; list rows are 32px. The page list caps at six rows (192px) and scrolls inside itself.

The panel is a flex column: a scroll region (settings) above a non-scrolling footer. The footer stacks notice, result, progress and the button with 8px gaps and 12px/16px padding. When the scroll region actually overflows, a hairline appears above the footer. The UI reports its content height and the plugin resizes the window, clamped to 160 to 640px.

Spacing rhythm: 4 / 8 / 12 / 16, with 24 and 32 as control and row heights.

## Elevation & Depth

Flat, tonal, and hairlined. Depth is expressed by gray fills (`bg-secondary` troughs, white selected segments) and 1px borders. Two shadows exist, both functional and both native to Figma's own controls.

### Shadow Vocabulary
- **Lifted row** (`box-shadow: 0 2px 6px rgba(0,0,0,0.14), 0 0 0 1px var(--border)`): only on a page row while it is being dragged.
- **Slider thumb** (`box-shadow: 0 0 0 1px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.2)`): the 12px white range thumb; focus swaps it for a 2px `border-selected` ring.

### Named Rules
**The Lift-Only-While-Held Rule.** Surfaces are flat at rest. A shadow appears only on the thing under the pointer while it is being moved.

## Shapes

Gently rounded rectangles. Controls, rows, notices, the result and the empty state use 5px; segments inside a segmented control use 4px so they nest inside the 1px trough padding; tracks and scrollbar thumbs use 2px to 4px; the slider thumb is a circle. Borders are 1px: solid hairlines for dividers and selected segments, dashed only for the empty state. Icons are 16px, drawn as 1px strokes with round caps on a 16px grid, inline SVG in `currentColor`.

## Components

### Buttons
Quiet and native; one loud button per panel.
- **Primary:** full-width, 32px tall, brand blue with white 500-weight label, 5px corners. Hover and pressed step darker. Disabled turns `bg-disabled` with disabled text. Focus ring is 2px `border-selected` at 2px offset. Label carries the count ("Export 3 pages", "Exporting…").
- **Text button:** 24px tall, 8px side padding, secondary text, no fill at rest; hover fills `bg-hover` and darkens the text; pressed fills `bg-pressed`.

### Segmented control
- **Style:** 24px trough in `bg-secondary`, 1px padding, 5px corners. Segments are equal width, secondary text.
- **Selected:** white segment, 1px hairline border, 4px corners, 500 weight, primary text. Hover on an unselected segment darkens text only.
- **Behavior:** `radiogroup` with a roving tabindex; one tab stop per control.

### Slider
4px track (2px radius): `icon-secondary` fill to the value, `bg-pressed` beyond, driven by a `--fill` custom property. 12px white thumb with the thumb shadow. The value sits right-aligned in a 22px tabular readout.

### Inputs / Fields
- **Style:** 24px tall, `bg-secondary` fill, 1px transparent border, 5px corners, 8px padding, inset 16px from the panel edge. A fixed secondary-ink suffix (".pdf") sits inside the field.
- **Hover:** hairline border appears.
- **Focus:** border turns `border-selected`, fill turns `bg`, caret is brand blue. Placeholder is tertiary ink.

### Page list (signature)
An ordered list of 32px rows: grip, page number, name (ellipsized), and W × H dimensions in secondary ink. The grip (six-dot, tertiary ink) is hidden at rest and fades in (120ms) on hover, focus or drag. Rows reorder by pointer drag (the held row lifts with the lifted-row shadow while neighbors settle over 180ms on the ease-out curve) or by Alt+Up/Down. The list is one tab stop with a roving tabindex; arrow keys move focus between rows. During export the list is locked and grips hide. A hint line ("Drag to reorder, or press Alt + ↑ / ↓.") shows only with two or more pages.

### Empty state
Dashed hairline box, 12px padding, 5px corners, 16px stroke icon in secondary ink, a 500-weight lead line, then secondary explanation.

### Notices
Tinted 8px-padded blocks with 5px corners: 16px status icon in the status hue, body text in primary ink, 500-weight lead, optional secondary detail line. Warning is `role="status"`, danger is `role="alert"`.

### Result readout
`bg-secondary` block, 8px padding: success (or warning, when over budget) icon spanning two lines, file name in 500 weight with the size right-aligned in 600 tabular figures, then a secondary note. Arrives with a 200ms fade-and-rise of 4px.

### Progress
4px track in `bg-pressed`, brand-blue bar scaled on X with a 240ms ease-out, and a secondary tabular label beneath.

## Do's and Don'ts

### Do:
- **Do** declare every color as `var(--figma-color-<name>, <light fallback>)` so Figma's light and dark themes apply untouched.
- **Do** keep all text at 11px/16px and build hierarchy from weight (400/500/600) and secondary or tertiary ink.
- **Do** use 24px controls, 32px rows, 16px horizontal insets and 5px corners.
- **Do** separate sections with 1px `border` hairlines, not boxes or shadows.
- **Do** use `tabular-nums` for every number the user compares: counts, dimensions, quality, file size, progress.
- **Do** draw icons as 16px inline SVG, 1px strokes, in `currentColor`.
- **Do** keep the footer and its primary action visible; let only settings scroll.
- **Do** give multi-option controls and lists a single tab stop with arrow-key movement, and honor `prefers-reduced-motion` by zeroing transitions and animations.

### Don't:
- **Don't** introduce colors, tints or decorative gradients that Figma's theme variables do not provide (the slider's hard-stop fill is a track technique, not decoration).
- **Don't** use brand blue for anything but the primary action, progress, selection and focus.
- **Don't** add cards, a hero, a large or decorative button, or any text size above 11px; the panel must not read as a website in an iframe.
- **Don't** put shadows on resting surfaces; only a dragged row and the slider thumb carry one.
- **Don't** add a second filled primary button to the panel.
