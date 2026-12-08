# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Designers working in Figma, in two equal groups:

- People exporting a 1–3 page resume or portfolio to send to recruiters or upload to application systems (ATS), where text must be selectable and searchable and the file must stay small.
- Designers sharing multi-page decks or reports by email or chat, where Figma's own PDF export comes out too large.

They run the plugin inside the Figma editor, usually at the end of a design task, with frames already selected.

## Product Purpose

Featherweight PDF exports selected Figma frames as one PDF that is small and keeps real, selectable text. Success: a PDF a fraction of the size of Figma's own export, visually identical, with text that copies, searches and parses.

## Positioning

Each page is a raster background with every text layer hidden, plus real text drawn on top using subset open-licensed fonts: eight popular families bundled for offline use, any other open font downloaded from Fontsource on demand. Text stays real without vector-outlining the whole design, which is what keeps files small.

## Operating Context

- Runs as a Figma plugin panel (Figma Design editor only), next to Figma's own UI, in light or dark theme.
- Two threads: the sandbox (`src/code.ts`) reads frames and rasterizes them; the UI iframe (`src/ui.ts`) builds the PDF with pdf-lib and triggers the download.
- Works offline with the bundled fonts. Goes online only to fetch fonts that aren't bundled (api.fontsource.org, cdn.jsdelivr.net), cached in clientStorage. Figma's plugin size limit is 15 MB.

## Capabilities and Constraints

- Selected frames, components and instances become pages, one per frame.
- Bundled fonts (all with Vietnamese) become real text offline: Inter (all weights), and Roboto, Open Sans, Montserrat, Be Vietnam Pro, Playfair Display, Lora and Roboto Mono in regular, medium, semibold and bold with italics. Other open fonts and weights are downloaded on demand. Paid or system fonts, fonts that can't be downloaded (offline), gradient or shadowed text and uncovered characters stay in the raster and can't be selected; the panel warns about them and says when it's offline.
- Supports hyperlinks, underline/strikethrough, list markers and text case.
- Background raster resolution: 1×, 2× or 3×.
- v1.1.0 adds: a page list with reordering, JPEG/PNG background format with quality, an editable file name, and a result readout (final size, page count, progress, warnings about text that stays image-only).

## Brand Commitments

- Name: "Featherweight PDF" (manifest and listing name; tagline "Lightweight PDF export"). Package and repository: `featherweight-pdf`. Formerly "2MB PDF is madness" (v1.0.0); the panel's "Under 2 MB" result note keeps a nod to it.
- The UI must feel native to Figma's UI3: Figma's theme colors, sizes and control patterns. Personality is limited to small details.

## Evidence on Hand

- The user's own two-page resume (English and Vietnamese) is the test asset. No published benchmarks, testimonials or user counts exist; don't invent any.

## Product Principles

1. Size is the point: the panel should make the resulting file size visible.
2. Real text, or say why not: when some text can't be selectable, tell the user before they send the file.
3. Native first: behave like a Figma panel, not a website inside one.
4. Few decisions: good defaults, so most exports are select, then export.
