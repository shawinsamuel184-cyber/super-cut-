/**
 * Compresses images in public/images/ for GitHub (smaller repo, faster Pages).
 * Skips files already under the size budget.
 */

import { existsSync, readdirSync, renameSync, statSync, unlinkSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const imagesRoot = resolve(__dirname, "../public/images");

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".bmp", ".svg"]);

/** Max width + JPEG quality per folder */
const PROFILES = {
  cuts: { maxWidth: 520, quality: 78, maxBytes: 90 * 1024, preferWebp: true },
  services: { maxWidth: 720, quality: 80, maxBytes: 120 * 1024, preferWebp: true },
  about: { maxWidth: 800, quality: 76, maxBytes: 110 * 1024, preferWebp: true },
  hero: { maxWidth: 1200, quality: 82, maxBytes: 180 * 1024, preferWebp: true },
  work: { maxWidth: 720, quality: 80, maxBytes: 120 * 1024, preferWebp: true },
};

const DEFAULT_PROFILE = { maxWidth: 800, quality: 80, maxBytes: 120 * 1024 };

function profileFor(relPath) {
  const folder = relPath.split(/[/\\]/)[0];
  return PROFILES[folder] ?? DEFAULT_PROFILE;
}

function walk(dir, files = []) {
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (IMAGE_EXT.has(extname(entry.name).toLowerCase())) files.push(full);
  }
  return files;
}

async function compressOne(filePath) {
  const rel = filePath.slice(imagesRoot.length + 1);
  const tmpPath = `${filePath}.tmp`;
  try {
    const profile = profileFor(rel);
    const before = statSync(filePath).size;

    // Skip SVG files since sharp doesn't handle them well
    if (extname(filePath).toLowerCase() === ".svg") {
      return { rel, before, after: before, skipped: true };
    }

    if (before <= profile.maxBytes) {
      return { rel, before, after: before, skipped: true };
    }

    const ext = extname(filePath).toLowerCase();

    let pipeline = sharp(filePath).rotate().resize({
      width: profile.maxWidth,
      withoutEnlargement: true,
    });

    if (profile.preferWebp) {
      pipeline = pipeline.webp({ quality: profile.quality });
      const webpPath = filePath.replace(/\.[^.]+$/, ".webp");
      await pipeline.toFile(tmpPath);
      unlinkSync(filePath);
      if (filePath !== webpPath && existsSync(webpPath)) unlinkSync(webpPath);
      renameSync(tmpPath, webpPath);
      const after = statSync(webpPath).size;
      return { rel, before, after, skipped: false, out: webpPath };
    } else if (profile.preferJpeg) {
      pipeline = pipeline.jpeg({ quality: profile.quality, mozjpeg: true });
      const jpgPath = filePath.replace(/\.[^.]+$/, ".jpg");
      await pipeline.toFile(tmpPath);
      unlinkSync(filePath);
      if (filePath !== jpgPath && existsSync(jpgPath)) unlinkSync(jpgPath);
      renameSync(tmpPath, jpgPath);
      const after = statSync(jpgPath).size;
      return { rel, before, after, skipped: false, out: jpgPath };
    }

    if (ext === ".png") {
      pipeline = pipeline.png({ quality: 80, compressionLevel: 9, effort: 10 });
    } else if (ext === ".webp") {
      pipeline = pipeline.webp({ quality: profile.quality });
    } else {
      pipeline = pipeline.jpeg({ quality: profile.quality, mozjpeg: true });
      if (ext !== ".jpg" && ext !== ".jpeg") {
        const jpgPath = filePath.replace(/\.[^.]+$/, ".jpg");
        await pipeline.toFile(tmpPath);
        const after = statSync(tmpPath).size;
        unlinkSync(filePath);
        renameSync(tmpPath, jpgPath);
        return { rel, before, after, skipped: false, converted: jpgPath };
      }
    }

    await pipeline.toFile(tmpPath);
    renameSync(tmpPath, filePath);
    const after = statSync(filePath).size;
    return { rel, before, after, skipped: false };
  } catch (error) {
    // Clean up tmp file if it exists
    if (existsSync(tmpPath)) {
      try { unlinkSync(tmpPath); } catch {}
    }
    console.log(`  ⚠️ Skipped ${rel}: ${error.message}`);
    return { rel, before: 0, after: 0, skipped: true };
  }
}

if (!existsSync(imagesRoot)) {
  console.log("[compress-images] No public/images folder — skipping.");
  process.exit(0);
}

const files = walk(imagesRoot);
if (!files.length) {
  console.log("[compress-images] No images found.");
  process.exit(0);
}

let saved = 0;
let processed = 0;

console.log(`[compress-images] Checking ${files.length} images…`);

for (const file of files) {
  const result = await compressOne(file);
  if (!result.skipped) {
    processed++;
    saved += result.before - result.after;
    console.log(
      `  ✓ ${result.rel}: ${Math.round(result.before / 1024)}KB → ${Math.round(result.after / 1024)}KB`
    );
  }
}

const total = walk(imagesRoot).reduce((sum, f) => sum + statSync(f).size, 0);
console.log(
  `[compress-images] Done. Compressed ${processed} file(s), saved ${Math.round(saved / 1024)}KB. Total images: ${Math.round(total / 1024 / 1024 * 100) / 100}MB`
);
