// Vercel serverless function: the page sends a prompt (and maybe one photo),
// this calls the Claude API with the secret key and sends back the text.
// The key lives only in Vercel's Environment Variables as ANTHROPIC_API_KEY.

const MODEL = 'claude-sonnet-5-5';
const MAX_PROMPT = 20000;      // characters
const MAX_IMAGE = 3000000;     // base64 characters (about 2 MB)

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ code: 'invalid_request', error: 'Use POST' });
    return;
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    res.status(500).json({ code: 'no_api_key', error: 'ANTHROPIC_API_KEY is not set in Vercel' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  const prompt = typeof body?.prompt === 'string' ? body.prompt : '';
  const images = Array.isArray(body?.images) ? body.images.slice(0, 1) : [];

  if (!prompt || prompt.length > MAX_PROMPT) {
    res.status(400).json({ code: 'invalid_request', error: 'Prompt missing or too long' });
    return;
  }

  const content = [];
  for (const img of images) {
    if (!img || typeof img.data !== 'string' || img.data.length > MAX_IMAGE) {
      res.status(400).json({ code: 'image_rejected', error: 'Photo missing or too large' });
      return;
    }
    const type = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(img.type) ? img.type : 'image/jpeg';
    content.push({ type: 'image', source: { type: 'base64', media_type: type, data: img.data } });
  }
  content.push({ type: 'text', text: prompt });

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 2500, messages: [{ role: 'user', content }] })
    });
    const data = await r.json().catch(() => ({}));

    if (!r.ok) {
      const code = r.status === 401 || r.status === 403 ? 'bad_api_key'
        : r.status === 429 ? 'rate_limited'
        : r.status === 400 ? 'invalid_request'
        : 'upstream_error';
      res.status(r.status).json({ code, error: data?.error?.message || 'Claude API error' });
      return;
    }

    const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    if (!text.trim()) {
      res.status(502).json({ code: 'empty_completion', error: 'Empty answer' });
      return;
    }
    res.status(200).json({ text, truncated: data.stop_reason === 'max_tokens' });
  } catch (e) {
    res.status(502).json({ code: 'upstream_error', error: 'Could not reach the Claude API' });
  }
};
