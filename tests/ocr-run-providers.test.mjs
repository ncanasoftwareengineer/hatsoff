import { createOcrProvider } from '../src/services/ocr/provider-factory.js';
import { join } from 'node:path';

async function run() {
  const imagePath = join(process.cwd(), 'src', 'images', 'logo.webp');
  const config = { language: 'eng', useProxy: true, proxyUrl: 'http://localhost:3100/api/ocr', enableDebugLogs: true };

  const tesseract = createOcrProvider({ ...config, provider: 'tesseract' });
  const ocrspace = createOcrProvider({ ...config, provider: 'ocr-space' });

  console.log('Running Tesseract provider...');
  const tRes = await tesseract.processImage(imagePath);
  console.log('Tesseract result:');
  console.log(JSON.stringify(tRes, null, 2));

  console.log('\nRunning OCR.space provider...');
  const sRes = await ocrspace.processImage(imagePath);
  console.log('OCR.space result:');
  console.log(JSON.stringify(sRes, null, 2));
}

run().catch(err => { console.error(err); process.exit(1); });
