import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import mammoth from 'mammoth';
import { GROQ_API_URL, getGroqModel } from './groq-config.mjs';

const require = createRequire(import.meta.url);
// Load environment variables from .env when present (development convenience)
try {
  const dotenv = require('dotenv');
  dotenv.config();
} catch (err) {
  // dotenv is optional; if it's not installed, continue silently
}
const fetch = globalThis.fetch || require('node-fetch');
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

const setStaticCacheHeaders = (res, filePath) => {
  if (filePath.endsWith('.js') || filePath.endsWith('.mjs') || filePath.endsWith('.css') || filePath.endsWith('.html')) {
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (filePath.endsWith('.webp') || filePath.endsWith('.png') || filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) {
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (filePath.endsWith('.gz')) {
    res.set('Content-Encoding', 'gzip');
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
  }
};

app.use(express.json());
app.use('/ocr-assets', express.static(path.join(__dirname, 'ocr-assets'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.gz')) {
      res.set('Content-Encoding', 'gzip');
    }
    setStaticCacheHeaders(res, filePath);
  }
}));
app.use(express.static(path.join(__dirname), {
  setHeaders: (res, filePath) => setStaticCacheHeaders(res, filePath)
}));
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const allowedOrigin = origin || 'http://192.168.100.10:3000';
  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Vary', 'Origin');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type,Accept');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});
app.use(express.static(path.join(__dirname, 'src')));
app.use('/node_modules', express.static(path.join(__dirname, 'node_modules')));

app.post('/api/ai', async (req, res) => {
  const apiKey = process.env.GROQ_API_KEY;
  const model = getGroqModel();
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';

  if (!apiKey) {
    return res.status(503).json({
      error: { code: 'missing_api_key', message: 'AI configuration is missing. Please configure GROQ_API_KEY.' }
    });
  }
  if (!prompt) {
    return res.status(400).json({
      error: { code: 'invalid_request', message: 'Please provide content for the AI request.' }
    });
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], temperature: 0.5 })
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const status = response.status;
      const code = status === 401 ? 'authentication_error'
        : status === 403 ? 'permission_denied'
        : status === 404 ? 'model_not_found'
          : status === 429 ? 'rate_limited'
            : status >= 500 ? 'groq_unavailable' : 'groq_request_error';
      const message = status === 401 ? 'The AI service rejected its server configuration.'
        : status === 403 ? 'The configured Groq key does not have permission to use the AI service.'
        : status === 404 ? `The configured AI model is unavailable: ${model}. Update GROQ_MODEL.`
          : status === 429 ? 'The AI service is rate-limited. Please try again shortly.'
            : data?.error?.message || 'The AI service rejected the request.';
      return res.status(status).json({ error: { code, message } });
    }

    const text = String(data?.choices?.[0]?.message?.content || '').trim();
    if (!text) {
      return res.status(502).json({ error: { code: 'empty_response', message: 'The AI service returned an empty response.' } });
    }
    return res.json({ text });
  } catch (error) {
    console.error('Groq network failure:', error?.message || error);
    return res.status(502).json({ error: { code: 'network_error', message: 'The AI service could not be reached. Please try again.' } });
  }
});

app.post('/api/ocr', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const fileName = req.file.originalname || '';
    const lowerName = fileName.toLowerCase();

    if (lowerName.endsWith('.docx')) {
      const result = await mammoth.extractRawText({ buffer: req.file.buffer });
      return res.json({
        ok: true,
        text: result?.value || '',
        source: 'docx'
      });
    }

    const apiKey = process.env.OCR_SPACE_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: 'OCR_SPACE_API_KEY is not configured on the server.'
      });
    }

    const form = new FormData();
    form.append('file', new Blob([req.file.buffer], { type: req.file.mimetype || 'application/octet-stream' }), req.file.originalname || 'upload');
    form.append('language', 'eng');
    form.append('isOverlayRequired', 'false');

    async function fetchWithRetry(url, options, retries = 3, backoff = 500) {
      for (let attempt = 0; attempt < retries; attempt++) {
        try {
          const resp = await fetch(url, options);
          const json = await resp.json().catch(() => ({}));

          // Consider transient server errors for retry (5xx) or network errors
          if (resp.ok) {
            return { response: resp, data: json };
          }

          const status = resp.status || 0;
          if (status >= 500 && attempt < retries - 1) {
            await new Promise(r => setTimeout(r, backoff * Math.pow(2, attempt)));
            continue;
          }

          return { response: resp, data: json };
        } catch (err) {
          if (attempt === retries - 1) throw err;
          await new Promise(r => setTimeout(r, backoff * Math.pow(2, attempt)));
        }
      }
    }

    const { response, data } = await fetchWithRetry('https://api.ocr.space/parse/image', {
      method: 'POST',
      headers: {
        apikey: apiKey
      },
      body: form
    }, 3, 500);

    if (!response.ok) {
      return res.status(response.status).json({ error: 'OCR.space request failed', details: data });
    }

    const parsedText = data?.ParsedResults?.[0]?.ParsedText || '';
    return res.json({
      ok: true,
      text: parsedText,
      raw: data,
      source: 'ocr-space'
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'OCR proxy failed.' });
  }
});

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'ocr-proxy' });
});

const port = Number(process.env.PORT || 3100);
app.listen(port, () => {
  console.log(`OCR proxy listening on port ${port}`);
});
