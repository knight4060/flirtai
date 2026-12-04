# Flirt AI

Dark Glassmorphism AI companion website with a Gemini-powered, age-appropriate friendly chat.

## Deploy on Vercel

1. Import this repository into Vercel.
2. Open **Project Settings → Environment Variables**.
3. Add `GEMINI_API_KEY` with your Google AI Studio API key.
4. Optionally add `GEMINI_MODEL` (default: `gemini-3.5-flash-lite`).
5. Redeploy the project.

The Gemini key is read only by the serverless function in `api/chat.js`; never place it in browser JavaScript or commit it to Git.

## Local preview

The static homepage can be opened directly. To test the API route locally, use Vercel CLI (`vercel dev`) and set `GEMINI_API_KEY` in a local `.env.local` file. Do not commit that file.

## Notes

- Gemini API free-tier availability and rate limits depend on Google's current plan, region, and model.
- Chat messages are sent to Gemini when submitted. This starter does not save chat history to an account or database.
- Conversations are designed to stay friendly and age-appropriate.
