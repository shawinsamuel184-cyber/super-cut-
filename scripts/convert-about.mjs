
import sharp from 'sharp';
import { existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const aboutDir = join(__dirname, '..', 'public', 'images', 'about');

const imagesToConvert = ['story-1.jpg', 'story-4.jpg', 'story-5.jpg'];

async function convertToWebp(fileName) {
  const inputPath = join(aboutDir, fileName);
  const outputPath = join(aboutDir, fileName.replace('.jpg', '.webp'));
  
  if (existsSync(inputPath)) {
    await sharp(inputPath)
      .rotate()
      .webp({ quality: 76 })
      .toFile(outputPath);
    console.log(`Converted ${fileName} to webp`);
    unlinkSync(inputPath); // Delete original jpg
  }
}

async function main() {
  for (const img of imagesToConvert) {
    await convertToWebp(img);
  }
  console.log('All about images converted to webp');
}

main().catch(console.error);
