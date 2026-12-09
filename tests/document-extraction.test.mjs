import assert from 'node:assert/strict';
import { extractDocumentText } from '../src/services/ocr.js';

const docxFile = {
  name: 'notes.docx',
  type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  arrayBuffer: async () => new ArrayBuffer(0)
};

const pdfFile = {
  name: 'notes.pdf',
  type: 'application/pdf',
  arrayBuffer: async () => new ArrayBuffer(0)
};

const docxResult = await extractDocumentText(docxFile);
const pdfResult = await extractDocumentText(pdfFile);

assert.equal(typeof docxResult, 'string');
assert.equal(typeof pdfResult, 'string');

console.log('Document extraction contract test passed');
