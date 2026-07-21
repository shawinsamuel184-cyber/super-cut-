
import sharp from 'sharp';
import { existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const servicesDir = join(__dirname, '..', 'public', 'images', 'services');

const imagesToConvert = [
  'beard-trim.jpg',
  'facial.jpg',
  'hair-colouring.jpg',
  'hair-cut.jpg',
  'hair-straightening.jpg',
  'hair-styling.jpg',
  'head-massage.jpg',
  'keratin-treatment.jpg',
  'kids-cut.jpg',
  'threading.jpg',
];

async function convertToWebp(fileName) {
  const inputPath = join(servicesDir, fileName);
  const outputPath = join(servicesDir, fileName.replace('.jpg', '.webp'));
  
  if (existsSync(inputPath)) {
    await sharp(inputPath)
      .rotate()
      .webp({ quality: 76 })
      .toFile(outputPath);
    console.log(`Converted ${fileName} to webp`);
    if (existsSync(inputPath)) {
      unlinkSync(inputPath); // Delete original jpg
      console.log(`Deleted ${fileName}`);
    }
  }
}

async function main() {
  for (const img of imagesToConvert) {
    await convertToWebp(img);
  }
  console.log('All services images converted to webp');
}

main().catch(console.error);
