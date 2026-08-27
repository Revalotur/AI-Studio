# On-Device AI Studio

A collection of AI tools that run **100% inside the user's browser** — no server, no API key, no cost. Built with Next.js, Transformers.js, and shadcn/ui.

## Why this exists

Most "AI apps" send your data to a server and bill you per token. This app does the opposite: models are downloaded once from the Hugging Face CDN, cached in the browser, and all inference happens **locally** using WebGPU (with a WASM fallback). It's free to run forever and keeps user data private.

## Features

| Tool | Task | Model |
|------|------|-------|
| **Summarizer** | `summarization` | `Xenova/distilbart-cnn-6-6` |
| **Translator** (EN→ID) | `translation` | `Helsinki-NLP/opus-mt-en-id` |
| **Sentiment** (multilingual) | `sentiment-analysis` | `Xenova/bert-base-multilingual-uncased-sentiment` |
| **Image** (classify + caption) | `image-classification` / `image-to-text` | `Xenova/vit-base-patch16-224` + `Xenova/vit-gpt2-image-captioning` |

## Tech stack

- **Next.js 15** (App Router, TypeScript)
- **@huggingface/transformers** v3 — runs ONNX models in-browser
- **shadcn/ui** + Tailwind CSS
- **Vercel** (free tier) — models are fetched from the HF CDN, so they never hit our bandwidth

## Architecture highlights

- **Web Worker (`app/worker.ts`)** owns all model pipelines so the UI never freezes during inference.
- **Singleton pipelines** — each model loads exactly once and is reused across requests.
- **WebGPU with WASM fallback** (`lib/gpu.ts`) — uses the GPU when available, degrades gracefully otherwise.
- **Lazy model loading** — a model is only downloaded the first time its tab is opened, with a live download-progress bar.
- **`next.config.ts`** aliases `sharp` and `onnxruntime-node` to `false` so Node-only deps aren't bundled into client code.

## Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

## What I learned

- Running ML in the browser is viable for many NLP/vision tasks and removes server & API costs entirely.
- Web Workers + a singleton pattern are essential to keep the UI responsive.
- Model size is the real UX tradeoff — progress feedback and lazy loading matter a lot.

## Deploy

Push to GitHub and import the repo on [Vercel](https://vercel.com). No environment variables or API keys required.
