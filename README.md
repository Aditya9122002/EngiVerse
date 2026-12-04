# EngiVerse AI

Interactive engineering learning lab: concept lessons, deterministic calculators,
a practice quiz, a local progress report, and an AI tutor panel.

## Getting started

```bash
npm install
cp .env.example .env.local   # optional: add GEMINI_API_KEY
npm run dev
```

Open http://localhost:3000.

The AI tutor needs a key. Set `GEMINI_API_KEY` in `.env.local` (server-side only) and
restart; without it `/api/tutor` replies `500` with a setup message that the chat panel
shows inline. The model defaults to `gemini-3.8-flash` and can be overridden with
`GEMINI_MODEL` if that ID is renamed or retired.

## AI tutor

`POST /api/tutor` streams newline-delimited JSON (`text` deltas, `tool_call` records,
`error`, `done`) from Gemini. The model never does arithmetic itself: five function
declarations in `src/lib/geminiTools.ts` are executed server-side against the same pure
functions in `src/calculators/`, and each call is echoed to the UI as a
"Calculator used" card. The tool loop allows up to 4 rounds and retries `429` responses
with exponential backoff.

Request body: `{ message, history[], level, language, context: { route, track, toolName } }`.

## Scripts

| Command         | Purpose                                  |
| --------------- | ---------------------------------------- |
| `npm run dev`   | Start the development server             |
| `npm run build` | Production build (type-checks everything) |
| `npm start`     | Serve the production build               |

## Structure

- `src/calculators/` — pure, framework-free calculation logic
  (CRC-16, Ohm's law, resistor colour codes, number bases, bitwise ops).
- `src/lib/` — track/lesson/quiz data, `localStorage` progress helpers, and Gemini
  function declarations plus the server-side tool executor (`geminiTools.ts`).
- `src/components/` — app shell, track picker, progress provider, tutor context, AI tutor panel.
- `src/app/` — pages plus the server-only Gemini route at `api/tutor/route.ts`.

All progress is stored in the browser under `engiverse_progress_v1`; no database is used.

## Verified check values

CRC-16 of ASCII `123456789` (`31 32 33 34 35 36 37 38 39`):

| Variant            | CRC    |
| ------------------ | ------ |
| CRC-16/MODBUS      | 0x4B37 |
| CRC-16/CCITT-FALSE | 0x29B1 |
| CRC-16/XMODEM      | 0x31C3 |
| CRC-16/ARC         | 0xBB3D |
