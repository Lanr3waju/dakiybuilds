'use server'

// Plain fetch against the REST API rather than the @google/genai SDK -
// avoids adding a dependency I have no way to npm-install/verify in
// this sandbox, and the REST surface is small enough that it's not a
// real trade-off here.
//
// Model name is env-overridable on purpose: Gemini model versions get
// deprecated on a rolling few-months basis (gemini-2.5-flash, for
// example, is already scheduled to shut down October 16, 2026), so
// hardcoding one with no escape hatch would quietly break this
// feature on a timer. Check https://ai.google.dev/gemini-api/docs/models
// for what's current before deploying, and set GEMINI_MODEL in Vercel
// if the default below has since been retired.
// Model name is env-overridable on purpose. Default to gemini-3.5-flash with automatic
// fallback to gemini-3.8-flash if temporary high demand (503) occurs.
const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash'
const FALLBACK_MODEL = DEFAULT_MODEL === 'gemini-3.8-flash' ? 'gemini-3.5-flash' : 'gemini-3.8-flash'
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta'

// responseSchema (optional): a Gemini-flavored JSON schema object -
// when provided, the model is constrained to return valid JSON
// matching it, which is what the forecast feature relies on instead
// of trying to parse free-form prose into structured fields.
// temperature (optional): defaults to 0.7 for varied generation when not explicitly set,
// or pass a specific float (e.g. 0.2 for strict forecasting, 0.85 for social posts).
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
    const res = await fetch(`${API_BASE}/models/${modelName}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
    })
    return res
  }

  let response = await callModel(DEFAULT_MODEL)

  // Automatic retry or model switch if 503 high demand spike occurs
  if (response.status === 503 && FALLBACK_MODEL) {
    console.warn(`Gemini 503 on ${DEFAULT_MODEL}, falling back to ${FALLBACK_MODEL}...`)
    response = await callModel(FALLBACK_MODEL)
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText)
    throw new Error(`Gemini API error (${response.status}): ${errorText}`)
  }

  const data = await response.json()
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || ''

  if (!text) {
    throw new Error('Gemini returned an empty response.')
  }

  return responseSchema ? JSON.parse(text) : text
}
