import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getOcrConfig } from '../src/services/ocr/config.js';

const config = getOcrConfig({
  VITE_OCR_PROVIDER: 'tesseract',
  VITE_OCR_LANGUAGE: 'eng',
  VITE_OCR_TIMEOUT_MS: '30000'
});

assert.ok(config.tesseractModulePath, 'expected tesseract module path to be resolved');
assert.match(config.tesseractModulePath, /tesseract\.esm\.min\.js/i);

globalThis.self = globalThis;
const modulePath = path.resolve(process.cwd(), 'ocr-assets/dist/tesseract.esm.min.js');
const tesseractModule = await import(pathToFileURL(modulePath).href);
const moduleApi = tesseractModule?.default || tesseractModule;
assert.equal(typeof moduleApi.createWorker, 'function', 'expected bundled Tesseract module to expose createWorker');

console.log('OCR browser compatibility tests passed');
