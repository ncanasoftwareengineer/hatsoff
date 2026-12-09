import assert from 'node:assert/strict';
import { detectFileType, validateUploadedFile } from '../src/services/file-upload.js';

const supportedImage = { name: 'scan.png', type: 'image/png', size: 2048 };
const supportedPdf = { name: 'notes.pdf', type: 'application/pdf', size: 1024 };
const supportedDocx = { name: 'paper.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 512 };
const unsupported = { name: 'notes.txt', type: 'text/plain', size: 128 };
const oversized = { name: 'huge.png', type: 'image/png', size: 11 * 1024 * 1024 };

assert.deepEqual(detectFileType(supportedImage), {
  isSupported: true,
  extension: '.png',
  mimeType: 'image/png',
  kind: 'image'
});

assert.deepEqual(detectFileType(supportedPdf), {
  isSupported: true,
  extension: '.pdf',
  mimeType: 'application/pdf',
  kind: 'document'
});

assert.deepEqual(detectFileType(supportedDocx), {
  isSupported: true,
  extension: '.docx',
  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  kind: 'document'
});

assert.equal(validateUploadedFile(unsupported).isValid, false);
assert.equal(validateUploadedFile(oversized).isValid, false);
assert.equal(validateUploadedFile(supportedImage).isValid, true);
assert.equal(validateUploadedFile(supportedPdf).isValid, true);
assert.equal(validateUploadedFile(supportedDocx).isValid, true);

console.log('File upload helper test passed');
