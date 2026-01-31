# 51Talk AssistHub – Netlify Edition

This repository contains a minimal Next.js application that demonstrates audio transcription via OpenAI Whisper, AI coaching using ChatGPT, and simple referral scoring.  It is designed for deployment on **Netlify** using the official Next.js runtime plugin.

## Quickstart

Install dependencies and start the development server:

```bash
pnpm install
# copy environment template and fill in your OpenAI API key
cp .env.example .env.local
pnpm dev
```

During development, API routes run locally and proxy calls to OpenAI’s Whisper and ChatGPT APIs.  The coaching endpoint uses the CARE framework to generate feedback using ChatGPT.

## Deployment to Netlify

1. Push this project to a Git repository (e.g. GitHub or GitLab).
2. Sign in to [Netlify](https://app.netlify.com/) and **create a new site** from your repository.
3. When prompted, set the build settings:
   - **Build command:** `pnpm build`
   - **Publish directory:** `.next`
4. Add the following **environment variables** in the Netlify dashboard:
   - `OPENAI_API_KEY` – your OpenAI API key (required for Whisper and ChatGPT)
   - `OPENAI_MODEL` (optional) – chat model name (defaults to `gpt-4o`)
   - `DEFAULT_AGENT_ID` (optional) – identifier used when persisting transcripts in external systems (not used by default)
5. Netlify will detect the Next.js framework and use the `@netlify/plugin-nextjs` plugin defined in `netlify.toml` to build and deploy the app.

## Available API Routes

- **POST `/api/transcribe`** – Accepts an audio file (wav/mp3) and proxies it to OpenAI Whisper.  Returns the transcription.
- **POST `/api/coach`** – Generates a coaching summary using ChatGPT based on the transcript and optional context.  Requires `OPENAI_API_KEY`.
- **POST `/api/referrals/score`** – Accepts a JSON payload with `leads` and `paid` arrays and returns a simple score (`score = leads*1 + paid*5`).

> **Note:** This version does not rely on Microsoft Dataverse, PowerPlatform or Copilot.  All data is processed transiently through API routes.