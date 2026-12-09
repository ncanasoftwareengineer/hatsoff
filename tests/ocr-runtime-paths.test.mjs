import assert from 'node:assert/strict';
import { getResolvedOcrProxyUrl, resolveOcrAssetUrl } from '../src/services/ocr/config.js';

assert.equal(
  getResolvedOcrProxyUrl({ proxyUrl: 'http://localhost:3100/api/ocr' }, 'https://gonotb.netlify.app'),
  'https://gonotb.netlify.app/api/ocr'
);

assert.equal(
  resolveOcrAssetUrl('/ocr-assets/worker.min.js', 'https://gonotb.netlify.app'),
  'https://gonotb.netlify.app/ocr-assets/worker.min.js'
);

assert.equal(
  resolveOcrAssetUrl('https://cdn.jsdelivr.net/npm/tesseract.js/dist/worker.min.js', 'https://gonotb.netlify.app'),
  'https://cdn.jsdelivr.net/npm/tesseract.js/dist/worker.min.js'
);

console.log('OCR runtime path tests passed');
