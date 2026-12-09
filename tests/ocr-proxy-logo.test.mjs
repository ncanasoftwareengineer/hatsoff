import { readFile } from 'node:fs/promises';

async function run() {
  try {
    const buffer = await readFile(new URL('../src/images/logo.webp', import.meta.url));
    const form = new FormData();
    form.append('file', new Blob([buffer], { type: 'image/webp' }), 'logo.webp');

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
