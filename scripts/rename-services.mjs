
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const servicesDir = path.join(__dirname, '..', 'public', 'images', 'services');

const renameMap = [
  { old: 'images (5).jpg', new: 'hair-cut.jpg' },
  { old: 'images (6).jpg', new: 'keratin-treatment.jpg' },
  { old: 'images (14).jpg', new: 'hair-straightening.jpg' },
  { old: 'images (15).jpg', new: 'hair-colouring.jpg' },
  { old: 'images (16).jpg', new: 'hair-styling.jpg' },
  { old: 'images (17).jpg', new: 'beard-trim.jpg' },
];

console.log('Renaming service images...');
for (const item of renameMap) {
  const oldPath = path.join(servicesDir, item.old);
  const newPath = path.join(servicesDir, item.new);
  
  if (fs.existsSync(oldPath)) {
    fs.renameSync(oldPath, newPath);
    console.log(`Renamed: ${item.old} → ${item.new}`);
  } else {
    console.log(`Skipping (not found): ${item.old}`);
  }
}

console.log('Done renaming!');
