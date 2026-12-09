import assert from 'node:assert/strict';

const previousConfig = globalThis.__GONOTB_CONFIG__;

try {
  globalThis.__GONOTB_CONFIG__ = {
    VITE_OCR_API_KEY: 'secret-key-from-runtime-config'
  };

  const { getOcrConfig } = await import('../src/services/ocr/config.js');
  const config = getOcrConfig();

  assert.equal(config.apiKey, '', 'OCR API key should not be exposed from browser-visible runtime config');
  assert.equal(config.useProxy, false, 'OCR should require an explicit proxy flow rather than accepting browser secrets');

  console.log('OCR config security test passed');
} finally {
  globalThis.__GONOTB_CONFIG__ = previousConfig;
}
