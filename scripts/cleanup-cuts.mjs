import { existsSync, readdirSync, unlinkSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = resolve(fileURLToPath(import.meta.url), "..");
const cutsPath = resolve(__dirname, "../public/images/cuts");

const files = readdirSync(cutsPath, { withFileTypes: true })
  .filter(e => e.isFile() && [".jpg", ".jpeg"].includes(extname(e.name).toLowerCase()));

console.log(`[cleanup-cuts] Found ${files.length} JPG files to delete...`);

for (const entry of files) {
  try {
    const filePath = join(cutsPath, entry.name);
    unlinkSync(filePath);
    console.log(`  ✓ Deleted ${entry.name}`);
  } catch (err) {
    console.error(`  ❌ Failed to delete ${entry.name}:`, err);
  }
}

console.log("[cleanup-cuts] Done!");
