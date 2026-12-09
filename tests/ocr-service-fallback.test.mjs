import assert from 'node:assert/strict';
import { createOcrService } from '../src/services/ocr/service.js';
import { OCR_STATUS } from '../src/services/ocr/types.js';

const image = { name: 'scan.png', type: 'image/png' };

function createFakeProvider(result) {
  return {
    getProviderName() {
      return result.provider;
    },
    async initialize() {
      return { ok: true, provider: result.provider };
    },
    async processImage() {
      return result;
    }
  };
}

const primaryResult = {
  provider: 'ocr-space',
  status: OCR_STATUS.ERROR,
  message: 'Unable to extract text from the image. Please try again with a different file.',
  extractedText: '',
  confidence: 0
};

const fallbackResult = {
  provider: 'tesseract',
  status: OCR_STATUS.SUCCESS,
  message: 'OCR completed successfully.',
  extractedText: 'hello world',
  confidence: 95
};

const fakeProviderFactory = ({ provider }) => {
  if (provider === 'ocr-space') {
    return createFakeProvider(primaryResult);
  }

  return createFakeProvider(fallbackResult);
};

const service = createOcrService({ provider: 'ocr-space' }, fakeProviderFactory);
const result = await service.processImage(image);

assert.equal(result.status, OCR_STATUS.SUCCESS);
assert.equal(result.provider, 'tesseract');
assert.equal(result.extractedText, 'hello world');
assert.equal(result.confidence, 95);

console.log('OCR service fallback test passed');
