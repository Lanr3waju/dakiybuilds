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
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash'
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta'

// responseSchema (optional): a Gemini-flavored JSON schema object -
// when provided, the model is constrained to return valid JSON
// matching it, which is what the forecast feature relies on instead
// of trying to parse free-form prose into structured fields.
export async function generateContent({ systemInstruction, prompt, responseSchema }) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not set - add it to your environment variables (see the AI feature setup notes).'
    )
  }

  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    ...(systemInstruction && {
      systemInstruction: { parts: [{ text: systemInstruction }] },
    }),
    ...(responseSchema && {
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema,
      },
    }),
  }

  const response = await fetch(`${API_BASE}/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(body),
  })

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
