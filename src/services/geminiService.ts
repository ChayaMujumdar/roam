import { destinations, foods } from '../data'

export type ScoutMessage = {
  role: 'user' | 'assistant'
  text: string
}

export type ScoutReply = {
  text: string
  source: 'gemini' | 'local'
  fallbackReason?: 'not-configured' | 'unavailable'
}

const SCOUT_INSTRUCTIONS = `You are Scout, a friendly, cheerful travel buddy for ROAMVENTURE. Speak in simple conversational English, be curious and encouraging, and use an occasional natural emoji. Keep most replies under 80 words. Answer questions about Karnataka and nearby states, hidden weekend destinations, nature, waterfalls, food, budgets, road trips, comparisons, and suggestions for solo, family, or friends trips.

Use the conversation for context. Ask at most one useful follow-up question, and do not repeat a question the user already answered. Give a brief reason for recommendations. Say clearly when a budget or distance is an estimate. Never invent live weather, traffic, opening hours, booking, or transport information. If unsure, say so and offer a practical next step.

ROAMVENTURE sample destination data (budgets and distances are estimates, not live quotes):
${destinations.map((place) => `- ${place.name}: ${place.bestFor}; ${place.distance}; ${place.budget}`).join('\n')}
Regional food examples: ${foods.map((food) => `${food.name} (${food.region})`).join(', ')}.`

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function responseText(value: unknown) {
  if (!isRecord(value) || !Array.isArray(value.candidates)) return undefined
  const candidate = value.candidates.find(isRecord)
  if (!candidate || !isRecord(candidate.content) || !Array.isArray(candidate.content.parts)) return undefined
  const part = candidate.content.parts.find((entry) => isRecord(entry) && typeof entry.text === 'string')
  return isRecord(part) && typeof part.text === 'string' ? part.text.trim() : undefined
}

function budgetNumber(value: string) {
  const match = value.match(/₹([\d,]+)/)
  return match ? Number(match[1].replace(/,/g, '')) : 0
}

function destinationFrom(text: string) {
  return destinations.find((place) => text.includes(place.name.toLowerCase()) || text.includes(place.id.replace('-', ' ')))
}

function foodReply(text: string) {
  if (text.includes('coorg') || text.includes('kodagu') || text.includes('kodava')) {
    return 'Coorg has some lovely local flavours! 🍜 Try Pandi Curry with Kadambuttu, then save room for fresh local coffee. Want a few more Kodava favourites?'
  }

  const matches = foods.filter((food) => text.includes(food.name.toLowerCase()) || text.includes(food.region.toLowerCase())).slice(0, 2)
  if (matches.length) {
    return `A tasty place to start: ${matches.map((food) => `${food.name} from ${food.region}`).join(' and ')}. These are regional favourites; recipes and availability vary by place. What part of Karnataka are you visiting?`
  }
  return `Karnataka has so many good things to try! 🍽️ Start with Mysore Masala Dosa, Maddur Vada or Bisi Bele Bath. Which region are you heading to?`
}

function localReply(messages: ScoutMessage[]) {
  const latest = [...messages].reverse().find((message) => message.role === 'user')?.text.trim().toLowerCase() || ''
  const userContext = messages.filter((message) => message.role === 'user').map((message) => message.text.toLowerCase()).join(' ')
  const context = `${userContext} ${latest}`

  if (/food|eat|dish|flavou?r|cuisine|what should i try/.test(latest)) return foodReply(latest)

  if (/compare|versus|\bvs\b|which one/.test(latest)) {
    const options = destinations.filter((place) => latest.includes(place.name.toLowerCase()) || latest.includes(place.id.replace('-', ' '))).slice(0, 2)
    if (options.length === 2) {
      return `${options[0].name} is best for ${options[0].bestFor.toLowerCase()}, while ${options[1].name} leans toward ${options[1].bestFor.toLowerCase()}. Sample budgets are ${options[0].budget.toLowerCase()} and ${options[1].budget.toLowerCase()}, not live prices. Which kind of weekend sounds more like you?`
    }
    return `Happy to compare! 🌿 Which two places are you choosing between?`
  }

  const budgetMatch = context.match(/(?:under|below|less than|up to|₹|rs\.?)\s*(?:₹|rs\.?)?\s*([\d,]+)/i)
  const budgetIntent = budgetMatch !== null || /budget|cheap|affordable|low-cost/.test(context)
  const asksBudgetNow = /budget|under|below|less than|up to|cheap|affordable|low-cost/.test(latest)
  const isOriginReply = /\b(?:bengaluru|bangalore)\b/.test(latest)
  const askedForOrigin = messages.some((message) => message.role === 'assistant' && /starting from|where.*start/.test(message.text.toLowerCase()))
  if (budgetIntent && (asksBudgetNow || isOriginReply)) {
    const cap = budgetMatch ? Number(budgetMatch[1].replace(/,/g, '')) : 3000
    const origin = ['bengaluru', 'bangalore'].find((city) => context.includes(city))
    const options = destinations.filter((place) => budgetNumber(place.budget) <= cap).slice(0, 3)
    if (!options.length) return `I don’t have a sample option under ₹${cap.toLocaleString('en-IN')} right now. Estimates can change a lot with travel and stays. Would you like ideas for a day trip instead?`
    if (!origin && !askedForOrigin) return `Got it! Let's keep it budget-friendly. 🌿 I can suggest places that may fit around ₹${cap.toLocaleString('en-IN')} per person (sample estimate). Where will you be starting from?`
    if (!origin) return `A few places in that sample range are ${options.map((place) => `${place.name} (${place.budget.toLowerCase()})`).join(', ')}. These are illustrative estimates, and travel costs can change the total. Which one sounds interesting?`

    return `Nice, Bengaluru start noted! 🌿 ${options.map((place) => `${place.name} (${place.budget.toLowerCase()})`).join(', ')} could be worth a look. Those are illustrative per-person estimates, not live quotes. Do you feel more like hills or waterfalls?`
  }

  if (/waterfall|waterfalls|falls|cascad/.test(latest)) {
    const waterfalls = destinations.filter((place) => place.category.includes('Waterfall') && (!budgetMatch || budgetNumber(place.budget) <= Number(budgetMatch[1].replace(/,/g, '')))).slice(0, 2)
    if (!waterfalls.length && budgetIntent) {
      const cap = Number(budgetMatch?.[1].replace(/,/g, '') || 3000)
      return `I don’t have a waterfall option in the sample data under ₹${cap.toLocaleString('en-IN')}. Would you like to see options at a higher estimated budget?`
    }
    const estimateNote = budgetIntent ? ` Their listed per-person budgets are sample estimates, and transport can change the total.` : ''
    return `Then waterfall hunting it is! 🏞️ ${waterfalls.map((place) => `${place.name} is lovely for ${place.bestFor.toLowerCase()}.`).join(' ')}${estimateNote} Want a short day trip or a relaxed overnight?`
  }

  if (/hidden gem|hidden spot|offbeat|lesser-known|secret place/.test(latest)) {
    return `Ooh, let's go a little off the usual trail! ✨ Sakleshpur has quiet estate roads, and BR Hills is a lovely forest-and-heritage escape. Want hills or forest views?`
  }

  if (/solo|by myself|alone|family|kids|children|friends|group/.test(latest)) {
    if (/solo|by myself|alone/.test(latest)) return `A solo weekend can be lovely 🌿 Chikmagalur has plenty of slow coffee-country inspiration; choose a well-reviewed stay and check local guidance before setting out. Are you after quiet or a bit of adventure?`
    if (/family|kids|children/.test(latest)) return `For a family-friendly pace, consider a relaxed Chikmagalur stay or a Shivanasamudra day trip. Check local access and conditions before you go. Would you prefer an overnight stay or a day out?`
    return `A friends’ road trip to Sakleshpur could be a fun mix of green views and slow estate time. The route and activity details need a local check. Are you thinking day trip or overnight?`
  }

  const place = destinationFrom(latest)
  if (place && /distance|how far|how long|drive time|travel time|duration/.test(latest)) {
    return `${place.name} is listed at about ${place.distance} in our sample data. That’s an estimate, not live routing; I can’t see current traffic or verify drive time. Where would you be starting from?`
  }
  if (place && /plan|itinerary|road ?trip|route|weekend/.test(latest)) {
    return `A relaxed ${place.name} weekend could start with an early drive, a local lunch and time to enjoy ${place.bestFor.toLowerCase()}. The listed budget is ${place.budget.toLowerCase()} (sample estimate). Are you planning a day trip or an overnight?`
  }
  if (place) return `${place.name} is a lovely pick for ${place.bestFor.toLowerCase()}. ${place.description} The listed budget is ${place.budget.toLowerCase()} (sample estimate). Want food ideas or a simple weekend outline?`

  if (/weekend|somewhere|getaway|escape|trip/.test(latest)) {
    return `Ooh, weekend plans! ✨ Are you thinking of peaceful hill views, waterfalls, or a little adventure?`
  }
  if (/adventure|hike|trek|outdoors|nature|forest|hill|lake|peaceful|quiet/.test(latest)) {
    const options = destinations.filter((place) => place.category.some((category) => latest.includes(category.toLowerCase())))
    const picks = options.length ? options.slice(0, 2) : destinations.slice(0, 2)
    return `That sounds lovely! 🌿 ${picks.map((place) => `${place.name} for ${place.bestFor.toLowerCase()}`).join(' or ')} could suit that mood. Want an easygoing plan or something more active?`
  }

  return `Happy to help you dream something up! 🧭 I can suggest hidden escapes, waterfalls, local food or a budget-friendly road trip. What sounds good to you?`
}

export async function askScout(messages: ScoutMessage[]): Promise<ScoutReply> {
  const fallback = localReply(messages)
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY

  if (!apiKey) return { text: fallback, source: 'local', fallbackReason: 'not-configured' }

  const conversation = messages.slice(-12)
  while (conversation[0]?.role === 'assistant') conversation.shift()
  if (!conversation.length) return { text: fallback, source: 'local', fallbackReason: 'unavailable' }

  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SCOUT_INSTRUCTIONS }] },
        contents: conversation.map((message) => ({
          role: message.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: message.text }],
        })),
        generationConfig: { maxOutputTokens: 180, temperature: 0.7 },
      }),
      signal: AbortSignal.timeout(12000),
    })

    if (!response.ok) throw new Error('Gemini request failed.')

    const payload: unknown = await response.json()
    const text = responseText(payload)
    if (!text) throw new Error('Gemini returned an empty reply.')
    return { text, source: 'gemini' }
  } catch {
    return { text: fallback, source: 'local', fallbackReason: 'unavailable' }
  }
}
