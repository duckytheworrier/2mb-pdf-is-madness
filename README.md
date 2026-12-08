# 2MB PDF is madness

A Figma plugin that exports selected frames as **one small PDF with real, selectable and searchable text**.

## Why I made this

Figma's default PDF export is madness. A simple 2-page design with a bit of text can come out as a **2MB+ PDF**, because every font gets embedded in full and a lot of the content is exported as heavy vector data. Send a few of those by email or upload them to a form with a size limit, and you hit a wall.

The workaround is to flatten everything to images, but then the text is no longer selectable or searchable.

This plugin takes the middle road:

- Each page is a **raster PNG background** (the frame with text hidden).
- A **real text layer** is drawn on top, so you can still select, copy and search it.
- Fonts are **subset**, so only the glyphs you actually used are embedded (roughly 5-15KB per font weight instead of ~330KB).
- Vietnamese text works, and hidden layers are excluded.

Result: a much smaller PDF where text is still text.

## Install

You need the Figma **desktop app** to import a plugin from a manifest file.

1. Go to the [latest release](https://github.com/duckytheworrier/2mb-pdf-is-madness/releases/latest) and download `2mb-pdf-is-madness-v1.0.0.zip`.
2. Unzip it somewhere permanent. Figma reads the plugin from this folder, so don't delete it afterwards. You should see `manifest.json` and a `dist` folder.
3. Open the Figma desktop app and open any design file.
4. Go to **Menu > Plugins > Development > Import plugin from manifest...**
5. Select the unzipped `manifest.json`.

Run it from **Menu > Plugins > Development > 2MB PDF is madness**.

## Use

1. Select one or more frames.
2. Run the plugin.
3. Click export. One PDF is downloaded, with one page per frame.

## Build from source

```powershell
npm install
npm run build
```

Then import `manifest.json` into Figma as above. Use `npm run watch` while developing.

See [HANDOFF.md](HANDOFF.md) for architecture notes and the font pipeline decisions.

## Privacy

The plugin needs no network access. Fonts are bundled and everything runs locally in Figma.
