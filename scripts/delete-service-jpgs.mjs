
import { existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const servicesDir = join(__dirname, '..', 'public', 'images', 'services');

const imagesToDelete = [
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

function deleteJpg(fileName) {
  const filePath = join(servicesDir, fileName);
  console.log('Trying to delete:', filePath);
  if (existsSync(filePath)) {
    try {
      unlinkSync(filePath);
      console.log(`✅ Deleted ${fileName}`);
    } catch (err) {
      console.error(`❌ Error deleting ${fileName}:`, err);
    }
  } else {
    console.log(`ℹ️  ${fileName} not found`);
  }
}

function main() {
  for (const img of imagesToDelete) {
    deleteJpg(img);
  }
  console.log('Done!');
}

main();
