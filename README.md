# Math Tutor

AI-powered step-by-step mathematics tutor.

- Text and image problem input
- Three user-requested hints: concept, approach, solution guide
- Follow-up questions do not consume hint steps
- Full solution is shown only when explicitly requested

## Local development
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set `OPENAI_API_KEY`.
4. Run `npm run dev`.

## Deploy
Import this repository into Vercel and set `OPENAI_API_KEY` in Project Settings → Environment Variables. Never commit API keys.
