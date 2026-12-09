import { Buffer } from 'node:buffer';

// Minimal 1x1 PNG
const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAIAAeIhvAAAAAElFTkSuQmCC';
const pngBuffer = Buffer.from(pngBase64, 'base64');

async function run() {
  try {
    const form = new FormData();
    form.append('file', new Blob([pngBuffer], { type: 'image/png' }), 'test.png');

    const res = await fetch('http://localhost:3100/api/ocr', { method: 'POST', body: form });
    const data = await res.json().catch(() => ({}));

    console.log('Status:', res.status, 'OK:', res.ok);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Proxy POST failed:', err.message || err);
    process.exitCode = 2;
  }
}

run();
