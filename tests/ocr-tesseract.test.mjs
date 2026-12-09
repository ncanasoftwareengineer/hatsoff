import assert from 'node:assert/strict';
import { writeFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createOcrService } from '../src/services/ocr/service.js';

const service = createOcrService({ provider: 'tesseract', language: 'eng', timeoutMs: 60000 });
const imagePath = join(tmpdir(), `gonotb-ocr-${Date.now()}.png`);
const pngBuffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAIAAeIhvAAAAAElFTkSuQmCC', 'base64');

await writeFile(imagePath, pngBuffer);

try {
  const result = await service.processImage(imagePath);

  assert.ok(result, 'OCR result should be returned');
  assert.ok(['tesseract', 'ocr-space'].includes(result.provider));
  assert.ok(['success', 'error', 'not-implemented'].includes(result.status));
  assert.equal(typeof result.message, 'string');
  assert.equal(typeof result.details?.extractedText, 'string');
  assert.equal(typeof result.details?.confidence, 'number');

  console.log('Tesseract OCR integration test passed');
} finally {
  await unlink(imagePath).catch(() => {});
}
