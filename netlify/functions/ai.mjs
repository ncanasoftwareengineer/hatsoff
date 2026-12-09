import { GROQ_API_URL, getGroqModel } from '../../groq-config.mjs';

export default async (request) => {
  const json = (payload, status) => new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });

  if (request.method !== 'POST') {
    return json({ error: { code: 'method_not_allowed', message: 'POST is required.' } }, 405);
  }

  const apiKey = process.env.GROQ_API_KEY;
  const model = getGroqModel();
  const body = await request.json().catch(() => null);
  const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';

  if (!apiKey) {
    return json({ error: { code: 'missing_api_key', message: 'AI configuration is missing. Please configure GROQ_API_KEY.' } }, 503);
  }
  if (!prompt) {
    return json({ error: { code: 'invalid_request', message: 'Please provide content for the AI request.' } }, 400);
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
      return json({ error: { code, message } }, status);
    }

    const text = String(data?.choices?.[0]?.message?.content || '').trim();
    return text
      ? json({ text }, 200)
      : json({ error: { code: 'empty_response', message: 'The AI service returned an empty response.' } }, 502);
  } catch (error) {
    console.error('Groq network failure:', error?.message || error);
    return json({ error: { code: 'network_error', message: 'The AI service could not be reached. Please try again.' } }, 502);
  }
};