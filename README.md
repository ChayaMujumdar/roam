# ROAMVENTURE

ROAMVENTURE is a frontend-only travel discovery prototype for Karnataka weekend escapes and local food. Destination distances and budgets are illustrative estimates; the login and trip planner are demos, not live services.

## Run locally

```sh
npm install
npm run dev
```

`npm run build` runs the TypeScript check and creates a production bundle. `npm run lint` checks the source with Oxlint.

## Optional Gemini connection

SCOUT and the weekend planner work with local sample suggestions when no API key is configured. To enable Gemini, set `VITE_GEMINI_API_KEY` in a local `.env.local` file; it is ignored by Git. Vite exposes `VITE_` variables in the browser bundle: only use a restricted public browser key, never a private or unrestricted secret. For a protected key, use a secure server-side proxy. Gemini errors fall back to friendly local suggestions. The Maps integration only creates a Google Maps search link.

Wishlist and demo profile data are stored in the browser's local storage.
