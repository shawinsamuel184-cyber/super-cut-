
import { existsSync, unlinkSync, readdirSync, statSync } from 'fs';
import { join, extname, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

function deleteFiles(dirPath, excludeFiles = []) {
  const files = readdirSync(dirPath);
  
  for (const file of files) {
    const filePath = join(dirPath, file);
    const stat = statSync(filePath);
    
    if (stat.isDirectory()) {
      deleteFiles(filePath, excludeFiles); // Recurse
    } else {
      const ext = extname(file).toLowerCase();
      if ((ext === '.jpg' || ext === '.jpeg') && !excludeFiles.includes(file)) {
        if (existsSync(filePath)) {
          unlinkSync(filePath);
          console.log(`🗑️  Deleted: ${file}`);
        }
      }
    }
  }
}

function main() {
  console.log('Deleting remaining JPG/JPEG in public/images...');
  const publicImagesDir = join(__dirname, '..', 'public', 'images');
  deleteFiles(publicImagesDir, ['g (17).jpg']);
  
  console.log('Deleting remaining JPG/JPEG in docs/images...');
  const docsImagesDir = join(__dirname, '..', 'docs', 'images');
  deleteFiles(docsImagesDir, []);
  
  console.log('✅ Done!');
}

main();
