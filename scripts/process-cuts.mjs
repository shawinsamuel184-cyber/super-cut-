import { existsSync, readdirSync, unlinkSync, renameSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = resolve(fileURLToPath(import.meta.url), "..");
const cutsPath = resolve(__dirname, "../public/images/cuts");

const files = readdirSync(cutsPath, { withFileTypes: true })
  .filter(e => e.isFile() && [".jpg", ".jpeg", ".png"].includes(extname(e.name).toLowerCase()));

console.log(`[process-cuts] Found ${files.length} images to convert to WebP...`);

for (const entry of files) {
  const filePath = join(cutsPath, entry.name);
  const tmpPath = `${filePath}.tmp`;
  const webpPath = filePath.replace(/\.[^.]+$/, ".webp");

  try {
    const before = statSync(filePath).size;

    await sharp(filePath)
      .rotate()
      .resize({ width: 520, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(tmpPath);

    unlinkSync(filePath);
    if (existsSync(webpPath)) unlinkSync(webpPath);
    renameSync(tmpPath, webpPath);

    const after = statSync(webpPath).size;
    console.log(`  ✓ ${entry.name}: ${Math.round(before/1024)}KB → ${Math.round(after/1024)}KB`);
  } catch (err) {
    console.error(`  ❌ ${entry.name}:`, err);
    if (existsSync(tmpPath)) try { unlinkSync(tmpPath); } catch {}
  }
}

console.log("[process-cuts] Done!");
