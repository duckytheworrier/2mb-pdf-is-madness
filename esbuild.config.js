const esbuild = require("esbuild");
const fs = require("fs");
const path = require("path");
const watch = process.argv.includes("--watch");

// Bundled third-party code and fonts; full texts in THIRD_PARTY_NOTICES.md.
const LICENSE_BANNER = { js: "/*! Bundles pdf-lib (MIT, (c) 2019 Andrew Dillon), @pdf-lib/fontkit (MIT, (c) Devon Govett and Andrew Dillon) and fonts under the SIL OFL 1.1: Inter, Roboto, Open Sans, Montserrat, Be Vietnam Pro, Playfair Display, Lora and Roboto Mono. See THIRD_PARTY_NOTICES.md. */" };

async function build() {
  fs.mkdirSync("dist", { recursive: true });

  // sandbox thread (no bundled deps, just Figma globals)
  await esbuild.build({
    minify: true,
    keepNames: true,
    entryPoints: ["src/code.ts"],
    bundle: true,
    outfile: "dist/code.js",
    target: "es2017",
  });

  // ui thread -> single IIFE we inline into ui.html
  // loader: binary turns .woff imports into Uint8Array constants
  await esbuild.build({
    minify: true,
    keepNames: true,
    entryPoints: ["src/ui.ts"],
    bundle: true,
    outfile: "dist/ui.bundle.js",
    format: "iife",
    target: "es2017",
    loader: { ".woff": "binary", ".ttf": "binary", ".otf": "binary" },
    banner: LICENSE_BANNER,
  });

  const uiJs = fs.readFileSync("dist/ui.bundle.js", "utf8");
  const htmlShell = fs.readFileSync("src/ui.html", "utf8");
  const html = htmlShell.replace("<!-- UI_SCRIPT -->", `<script>${uiJs}</script>`);
  fs.writeFileSync("dist/ui.html", html);
  console.log("built");
}

async function buildWatch() {
  fs.mkdirSync("dist", { recursive: true });

  const codeCtx = await esbuild.context({
    entryPoints: ["src/code.ts"],
    bundle: true,
    outfile: "dist/code.js",
    target: "es2017",
  });

  const uiCtx = await esbuild.context({
    entryPoints: ["src/ui.ts"],
    bundle: true,
    outfile: "dist/ui.bundle.js",
    format: "iife",
    target: "es2017",
    loader: { ".woff": "binary", ".ttf": "binary", ".otf": "binary" },
    banner: LICENSE_BANNER,
    plugins: [
      {
        name: "inline-html",
        setup(build) {
          build.onEnd(() => {
            try {
              const uiJs = fs.readFileSync("dist/ui.bundle.js", "utf8");
              const htmlShell = fs.readFileSync("src/ui.html", "utf8");
              const html = htmlShell.replace("<!-- UI_SCRIPT -->", `<script>${uiJs}</script>`);
              fs.writeFileSync("dist/ui.html", html);
              console.log("rebuilt", new Date().toLocaleTimeString());
            } catch (e) {
              console.error("html inline failed:", e);
            }
          });
        },
      },
    ],
  });

  await Promise.all([codeCtx.watch(), uiCtx.watch()]);
  console.log("watching...");
}

if (watch) {
  buildWatch().catch(console.error);
} else {
  build().catch((e) => { console.error(e); process.exit(1); });
}
