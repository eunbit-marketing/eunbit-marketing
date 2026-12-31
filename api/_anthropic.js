import { DEFAULT_MODEL } from './_prompt-data.js';

const FALLBACK_MODELS = [
  DEFAULT_MODEL,
  'claude-haiku-4-5-20251001',
  'claude-3-5-sonnet-20241022',
  'claude-3-haiku-20240307',
];

export function sendAIError(res, status) {
  // Provider credentials belong to the server, not the shop owner's session.
  if (status === 401 || status === 403) {
    return res.status(503).json({ code: 'AI_UNAVAILABLE', error: 'AI service unavailable' });
  }
  return res.status(status === 429 ? 429 : 502).json({ error: 'AI request failed' });
}

export async function callAnthropicMessages(apiKey, body) {
  const modelQueue = uniqueModels([
    process.env.ANTHROPIC_MODEL,
    body.model,
    ...FALLBACK_MODELS,
  ]);

  let lastResult = null;

  for (const model of modelQueue) {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey.trim(),
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ ...body, model }),
    });

    const data = await response.json().catch(() => ({}));
    lastResult = { response, data, model };

    if (response.ok || [401, 403, 429].includes(response.status) || !isModelAccessError(response, data)) {
      return lastResult;
    }
  }

  return lastResult;
}

function uniqueModels(models) {
  return models
    .filter(model => typeof model === 'string' && model.trim())
    .map(model => model.trim())
    .filter((model, index, all) => all.indexOf(model) === index);
}

function isModelAccessError(response, data) {
  const message = String(data?.error?.message || data?.message || '');
  const type = String(data?.error?.type || data?.type || '');
  return response.status === 404 || /model/i.test(message) || /model/i.test(type);
}
