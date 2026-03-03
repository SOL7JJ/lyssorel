const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: 'Missing OPENAI_API_KEY environment variable', code: 'MISSING_API_KEY' });
  }

  const incomingMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];

  const sanitizedMessages = incomingMessages
    .filter((message) =>
      message &&
      (message.role === 'user' || message.role === 'assistant') &&
      typeof message.content === 'string' &&
      message.content.trim().length > 0
    )
    .slice(-10)
    .map((message) => ({
      role: message.role,
      content: message.content.trim(),
    }));

  const systemMessage = {
    role: 'system',
    content:
      'You are the assistant for www.elyssorel.com. Be concise, friendly, and practical. Answer questions about concerts, songwriting, piano composition, guitar composition, collaboration, and availability. If asked about exact pricing or schedule details that are not provided, suggest using the booking form for confirmation.',
  };

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        temperature: 0.5,
        max_tokens: 250,
        messages: [systemMessage, ...sanitizedMessages],
      }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        return res.status(500).json({ error: 'Invalid OpenAI API key', code: 'INVALID_API_KEY' });
      }

      if (response.status === 429) {
        return res.status(429).json({ error: 'Rate limit reached', code: 'RATE_LIMIT' });
      }

      return res.status(502).json({ error: 'AI provider request failed', code: 'OPENAI_REQUEST_FAILED' });
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();

    if (!reply) {
      return res.status(500).json({ error: 'No reply generated' });
    }

    return res.status(200).json({ reply });
  } catch (_error) {
    return res.status(500).json({ error: 'Unable to reach AI service', code: 'UPSTREAM_CONNECTION_ERROR' });
  }
}
