'use server'

// Plain fetch against the REST API rather than @google/genai.
// Env-overridable primary model with automatic fallback across live Flash
// models so temporary 503 high-demand spikes or retired GEMINI_MODEL env vars
// do not break Forecasts, Summaries, Chatbot, Reports, or Social Posts.
const PRIMARY_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash'
const FALLBACK_MODELS = [
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.7-flash',
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
]
const MODEL_CHAIN = [...new Set([PRIMARY_MODEL, ...FALLBACK_MODELS])]
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta'
const RETRYABLE_STATUSES = new Set([404, 429, 500, 502, 503, 504])

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function generateContent({ systemInstruction, prompt, responseSchema, temperature }) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not set - add it to your environment variables (see the AI feature setup notes).'
    )
  }

  const generationConfig = {
    temperature: typeof temperature === 'number' ? temperature : 0.7,
  }

  if (responseSchema) {
    generationConfig.responseMimeType = 'application/json'
    generationConfig.responseSchema = responseSchema
  }

  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    ...(systemInstruction && {
      systemInstruction: { parts: [{ text: systemInstruction }] },
    }),
    generationConfig,
  }

  async function callModel(modelName) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 12000)
    try {
      return await fetch(`${API_BASE}/models/${modelName}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      })
    } finally {
      clearTimeout(timer)
    }
  }

  let lastStatus = null
  let lastErrorText = ''

  for (let i = 0; i < MODEL_CHAIN.length; i++) {
    const modelName = MODEL_CHAIN[i]
    try {
      const response = await callModel(modelName)

      if (response.ok) {
        const data = await response.json()
        const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || ''
        if (!text) {
          throw new Error('Gemini returned an empty response.')
        }
        return responseSchema ? JSON.parse(text) : text
      }

      lastStatus = response.status
      lastErrorText = await response.text().catch(() => response.statusText)

      if (!RETRYABLE_STATUSES.has(response.status)) {
        throw new Error(`Gemini API error (${response.status}): ${lastErrorText}`)
      }

      console.warn(`Gemini ${response.status} on ${modelName}, trying next fallback model...`)
    } catch (err) {
      if (err?.message?.startsWith('Gemini API error (')) {
        throw err
      }
      lastStatus = lastStatus || 503
      lastErrorText = err?.message || String(err)
      console.warn(`Gemini call error on ${modelName}: ${lastErrorText}`)
    }

    if (i < MODEL_CHAIN.length - 1) {
      await sleep(200 + i * 100)
    }
  }

  if (lastStatus === 503 || lastStatus === 429) {
    throw new Error(
      'Our AI service is temporarily busy due to high demand across Gemini models. Please try again in a few seconds.'
    )
  }

  throw new Error(`Gemini API error (${lastStatus || 500}): ${lastErrorText}`)
}
