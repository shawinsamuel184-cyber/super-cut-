
import sharp from 'sharp';
import { existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const servicesDir = join(__dirname, '..', 'public', 'images', 'services');
const inputPath = join(servicesDir, 'hair-styling.jpg');
const outputPath = join(servicesDir, 'hair-styling.webp');

async function fixIt() {
  await sharp(inputPath)
    .rotate()
    .webp({ quality: 76 })
    .toFile(outputPath);
  console.log('✅ Converted hair-styling.jpg → hair-styling.webp');
  unlinkSync(inputPath);
  console.log('🗑️  Deleted hair-styling.jpg');
}

fixIt().catch(console.error);
