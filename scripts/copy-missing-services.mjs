
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const servicesDir = path.join(__dirname, '..', 'public', 'images', 'services');

// Copy existing images to missing ones temporarily
const copyMap = [
  { src: 'hair-cut.jpg', dest: 'head-massage.jpg' },
  { src: 'signature-cut.jpg', dest: 'facial.jpg' },
  { src: 'beard-trim.jpg', dest: 'threading.jpg' },
];

console.log('Copying missing service images...');
for (const item of copyMap) {
  const srcPath = path.join(servicesDir, item.src);
  const destPath = path.join(servicesDir, item.dest);
  
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`Copied: ${item.src} → ${item.dest}`);
  } else {
    console.log(`Skipping (source not found): ${item.src}`);
  }
}

console.log('Done copying!');
