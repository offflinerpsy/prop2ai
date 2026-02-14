const V0_MODEL = 'v0-1.5-md';
const V0_CHAT_COMPLETIONS_URL = 'https://api.v0.dev/v1/chat/completions';

function ensureV0Key() {
  const apiKey = process.env.V0_API_KEY;
  if (!apiKey || apiKey === 'YOUR_V0_API_KEY_HERE') {
    throw new Error('Set a valid V0_API_KEY in .env to use v0 design workflow.');
  }
  return apiKey;
}

function buildSystemPrompt() {
  return [
    'You are a senior UI/UX and frontend design assistant for AI Room Renovator.',
    'Output concise, production-focused Tailwind UI guidance or HTML snippets.',
    'Prioritize real-estate style pages (clean, premium, conversion-focused).',
    'Avoid explanations longer than needed.'
  ].join(' ');
}

async function generateDesignSuggestion({ task, currentContext }) {
  const apiKey = ensureV0Key();

  const userPrompt = [
    `Task: ${task || 'Improve visual hierarchy and conversion UX for the upload-to-result flow.'}`,
    currentContext ? `Current context:\n${currentContext}` : '',
    'Return: short rationale + Tailwind-ready HTML/CSS suggestions.'
  ]
    .filter(Boolean)
    .join('\n\n');

  const response = await fetch(V0_CHAT_COMPLETIONS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: V0_MODEL,
      stream: false,
      messages: [
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: userPrompt }
      ]
    })
  });

  const payload = await response.json();

  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || 'v0 API request failed.';
    throw new Error(message);
  }

  const suggestion = payload?.choices?.[0]?.message?.content;
  if (!suggestion) {
    throw new Error('v0 API returned an unexpected response format.');
  }

  return {
    model: payload.model || V0_MODEL,
    suggestion
  };
}

export { generateDesignSuggestion };
