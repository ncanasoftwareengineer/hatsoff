import assert from 'node:assert/strict';
import { createOcrService } from '../src/services/ocr/service.js';
import { OCR_PROVIDER_TYPES } from '../src/services/ocr/types.js';

const service = createOcrService({
  provider: OCR_PROVIDER_TYPES.OCRSPACE,
  useProxy: true,
  proxyUrl: 'http://localhost:3100/api/ocr'
});

const image = {
  name: 'sample.png',
  type: 'image/png',
  size: 2048,
  arrayBuffer: async () => new Uint8Array([137, 80, 78, 71]).buffer
};

const result = await service.processImage(image);
assert.equal(result.provider, OCR_PROVIDER_TYPES.OCRSPACE);
assert.notEqual(result.status, 'not-implemented');
assert.equal(typeof result.message, 'string');

console.log('OCR architecture test passed');
