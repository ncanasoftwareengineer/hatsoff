import { createOcrService } from '../src/services/ocr/service.js';
import { join } from 'node:path';

async function run() {
  const service = createOcrService();
  const imagePath = join(process.cwd(), 'src', 'images', 'logo.webp');

  console.log('Running OCR diagnostic for:', imagePath);

  const result = await service.processImage(imagePath);

  console.log('OCR Result:');
  console.log(JSON.stringify(result, null, 2));
}

run().catch(err => { console.error(err); process.exit(1); });
