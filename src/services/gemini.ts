import { getDemoTripIdea, type TripIdea } from './travelAssistant'

type TripIdeaResult = {
  idea: TripIdea
  source: 'gemini' | 'demo'
  notice?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseTripIdea(value: unknown): TripIdea {
  if (!isRecord(value) || typeof value.title !== 'string' || typeof value.summary !== 'string' || !Array.isArray(value.stops)) {
    throw new Error('The travel assistant returned an unexpected response.')
  }

  const stops = value.stops.filter((stop): stop is string => typeof stop === 'string').map((stop) => stop.trim()).filter(Boolean)
  if (stops.length === 0) throw new Error('The travel assistant did not return any trip ideas.')

  return { title: value.title.trim(), summary: value.summary.trim(), stops }
}

function responseText(value: unknown) {
  if (!isRecord(value) || !Array.isArray(value.candidates)) return undefined
  const candidate = value.candidates.find(isRecord)
  if (!candidate || !isRecord(candidate.content) || !Array.isArray(candidate.content.parts)) return undefined
  const part = candidate.content.parts.find((entry) => isRecord(entry) && typeof entry.text === 'string')
  return isRecord(part) && typeof part.text === 'string' ? part.text : undefined
}

export async function generateTripIdea(destination: string): Promise<TripIdeaResult> {
  const fallback = getDemoTripIdea(destination)
  // Vite exposes this value in the browser bundle; configure only a restricted public key, never a private secret.
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY

  if (!apiKey) {
    return {
      idea: fallback,
      source: 'demo',
      notice: 'Gemini is not configured. This is a local sample idea; no AI request was made.',
    }
  }

  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Create a concise, realistic weekend trip idea for ${destination}. Return only JSON with string fields "title" and "summary", and a "stops" array of three short strings. Do not invent current prices, opening hours, or live availability.` }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    })

    if (!response.ok) throw new Error('The Gemini request was not successful.')

    const payload: unknown = await response.json()
    const text = responseText(payload)
    if (!text) throw new Error('Gemini returned no trip idea.')

    return { idea: parseTripIdea(JSON.parse(text)), source: 'gemini' }
  } catch {
    return {
      idea: fallback,
      source: 'demo',
      notice: 'Gemini could not provide an idea. Showing the local sample instead.',
    }
  }
}
