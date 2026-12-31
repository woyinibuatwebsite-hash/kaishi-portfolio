export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: { message: 'Method not allowed' } });
  const key = process.env.TOKENMURAH_API_KEY;
  if (!key) return res.status(503).json({ error: { message: 'Claude provider is not configured on the server' } });
  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 32 ||
      messages.some(m => !['system', 'user', 'assistant'].includes(m?.role) || typeof m?.content !== 'string' || m.content.length > 8000)) {
    return res.status(400).json({ error: { message: 'Invalid chat messages' } });
  }
  try {
    const upstream = await fetch('https://tokenmurah.net/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'claude-opus-5.6', messages, max_tokens: 500, temperature: 0.8, stream: true }),
      signal: AbortSignal.timeout(25000)
    });
    if (!upstream.ok) {
      const body = await upstream.json().catch(() => ({}));
      return res.status(upstream.status === 429 ? 429 : 502).json({ error: { message: upstream.status === 429 ? 'AI rate limit reached. Try again shortly.' : (body.error?.message || 'Claude provider request failed') } });
    }
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const reader = upstream.body.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(Buffer.from(value));
      }
    } finally { reader.releaseLock(); res.end(); }
  } catch (e) {
    if (!res.headersSent) res.status(502).json({ error: { message: 'AI service temporarily unavailable' } });
    else res.end();
  }
}
