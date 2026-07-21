
import sharp from 'sharp';
import { existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

async function convertSingleFile(inputDir, fileName, outputExt = 'webp') {
  const inputPath = join(inputDir, fileName);
  const ext = fileName.slice(fileName.lastIndexOf('.'));
  const baseName = fileName.slice(0, fileName.lastIndexOf('.'));
  const outputPath = join(inputDir, `${baseName}.${outputExt}`);

  if (existsSync(inputPath)) {
    await sharp(inputPath)
      .rotate()
      .webp({ quality: 76 })
      .toFile(outputPath);
    console.log(`✅ Converted ${fileName} → ${baseName}.${outputExt}`);
    unlinkSync(inputPath);
    console.log(`🗑️  Deleted ${fileName}`);
  }
}

async function main() {
  // Fix docs/images/services
  const docsServicesDir = join(__dirname, '..', 'docs', 'images', 'services');
  await convertSingleFile(docsServicesDir, 'hair-styling.jpg');
  await convertSingleFile(docsServicesDir, 'kids-cut.jpg');

  // Optional: Fix story-1.png in docs/images/about
  const docsAboutDir = join(__dirname, '..', 'docs', 'images', 'about');
  if (existsSync(join(docsAboutDir, 'story-1.png'))) {
    await convertSingleFile(docsAboutDir, 'story-1.png');
  }

  console.log('\n✨ All docs image fixes complete!');
}

main().catch(console.error);
