
import sharp from 'sharp';
import { existsSync, unlinkSync, readdirSync, statSync } from 'fs';
import { join, extname, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

async function convertFileToWebp(inputPath, outputPath) {
  await sharp(inputPath)
    .rotate()
    .webp({ quality: 76 })
    .toFile(outputPath);
  console.log(`✅ Converted: ${basename(inputPath)} → ${basename(outputPath)}`);
  unlinkSync(inputPath);
  console.log(`🗑️  Deleted: ${basename(inputPath)}`);
}

async function processDirectory(dirPath, excludeFiles = []) {
  const files = readdirSync(dirPath);
  
  for (const file of files) {
    const filePath = join(dirPath, file);
    const stat = statSync(filePath);
    
    if (stat.isDirectory()) {
      await processDirectory(filePath, excludeFiles); // Recurse into subdirectories
    } else {
      const ext = extname(file).toLowerCase();
      if ((ext === '.jpg' || ext === '.jpeg') && !excludeFiles.includes(file)) {
        const outputFileName = basename(file, ext) + '.webp';
        const outputPath = join(dirPath, outputFileName);
        await convertFileToWebp(filePath, outputPath);
      }
    }
  }
}

async function main() {
  console.log('Processing public/images...');
  const publicImagesDir = join(__dirname, '..', 'public', 'images');
  await processDirectory(publicImagesDir, ['g (17).jpg']); // Exclude g (17).jpg

  console.log('\nProcessing docs/images...');
  const docsImagesDir = join(__dirname, '..', 'docs', 'images');
  await processDirectory(docsImagesDir, []); // No exclusions for docs

  console.log('\n✨ All conversions complete!');
}

main().catch(console.error);
