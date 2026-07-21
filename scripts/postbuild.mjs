// Copies the built single-file site into /docs for GitHub Pages (branch: main, folder: /docs).
// Images are copied from public/images → docs/images at build time only (not stored twice in git).

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, "..");
const distDir = resolve(projectRoot, "dist");
const docsDir = resolve(projectRoot, "docs");
const publicImages = resolve(projectRoot, "public", "images");

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".bmp", ".svg"]);

const srcIndex = resolve(distDir, "index.html");

if (!existsSync(srcIndex)) {
  console.error("[postbuild] dist/index.html not found. Run `npm run build` first.");
  process.exit(1);
}

mkdirSync(docsDir, { recursive: true });

copyFileSync(srcIndex, resolve(docsDir, "index.html"));
copyFileSync(srcIndex, resolve(docsDir, "404.html"));
writeFileSync(resolve(docsDir, ".nojekyll"), "");

/** Copy image files only — no README duplicates */
function copyImagesOnly(src, dest) {
  rmSync(dest, { recursive: true, force: true });

  function walk(relDir) {
    const abs = join(src, relDir);
    if (!existsSync(abs)) return;

    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      const rel = relDir ? join(relDir, entry.name) : entry.name;
      const from = join(src, rel);
      const to = join(dest, rel);

      if (entry.isDirectory()) {
        mkdirSync(to, { recursive: true });
        walk(rel);
      } else if (IMAGE_EXT.has(extname(entry.name).toLowerCase())) {
        mkdirSync(dirname(to), { recursive: true });
        copyFileSync(from, to);
      }
    }
  }

  walk("");
}

if (existsSync(publicImages)) {
  copyImagesOnly(publicImages, resolve(docsDir, "images"));
  const count = walkCount(resolve(docsDir, "images"));
  const bytes = folderSize(resolve(docsDir, "images"));
  console.log(`  - docs/images/ (${count} photos, ${Math.round(bytes / 1024 / 1024 * 100) / 100}MB)`);
}

function walkCount(dir) {
  if (!existsSync(dir)) return 0;
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) n += walkCount(p);
    else if (IMAGE_EXT.has(extname(entry.name).toLowerCase())) n++;
  }
  return n;
}

function folderSize(dir) {
  if (!existsSync(dir)) return 0;
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) total += folderSize(p);
    else total += statSync(p).size;
  }
  return total;
}

console.log("[postbuild] Wrote:");
console.log("  - docs/index.html");
console.log("  - docs/404.html");
console.log("  - docs/.nojekyll");
console.log("\nPush to main, then GitHub Pages → branch main / folder /docs");
console.log("(Run npm run build before pushing so docs/images is generated)");
