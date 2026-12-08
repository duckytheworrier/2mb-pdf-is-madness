---
version: 1
slug: "src-ui-html"
primary_target: "src/ui.html"
related_targets: ["src/ui.ts"]
---

Scope: the plugin panel (src/ui.html + src/ui.ts). Mode: Operate.

Audience and job: Figma designers exporting selected frames (resumes, decks) to one small PDF with real text. Task: check pages and order, pick image format, name the file, export, read the result.

States: empty selection, frames selected, frames with non-Inter text (warning), exporting (progress), done (size readout), error.

Constraints: native Figma UI3 (user's answer "Fit Figma's own UI"); theme colors from Figma; no network.

## Direction contract

THESIS: A native Figma panel whose one job is to make the export's size and fidelity visible. Refuses the website-in-an-iframe look (cards, big hero button, decorative color).

OWN-WORLD: Figma UI3 tokens via themeColors (--figma-color-*), light and dark. Inter 11px/16px, 550 weight section titles, 24px controls, 5px radius, hairline section dividers, brand blue only on the primary action, selection and focus. 16px stroke icons.

STORY: The user sees which frames become which pages, fixes the order, chooses JPEG or PNG, names the file, exports, and sees the final size plus any text that couldn't stay selectable.

FIRST VIEWPORT: 300px wide. Top: "Pages" section with an ordered, draggable page list (number, name, W×H). Middle: "Image" section (format segmented control, quality slider, resolution segmented control), then "File name" input. Bottom: sticky footer with the warning line, progress, result and a full-width primary button "Export N pages".

FORM: seed: none (pinned) — "Fit Figma's own UI: It should feel native next to Figma's UI3 panels (light and dark theme, Figma's sizes), with personality only in small details."

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
