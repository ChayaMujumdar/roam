export type TripIdea = {
  title: string
  summary: string
  stops: string[]
}

export function getDemoTripIdea(destination: string): TripIdea {
  const place = destination.trim() || 'the Western Ghats'
  return {
    title: `A slower weekend in ${place}`,
    summary: 'A sample idea from ROAMVENTURE’s browser demo — personalise it to make it your own.',
    stops: ['Leave early and make the drive part of the adventure', 'Find a locally loved lunch spot', 'Save the last hour for a viewpoint and a slow cup of coffee'],
  }
}
