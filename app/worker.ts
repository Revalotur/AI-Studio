import { pipeline } from "@huggingface/transformers";

type TaskKey =
  | "summarization"
  | "translation"
  | "sentiment"
  | "image-classification"
  | "image-captioning";

const MODELS: Record<TaskKey, { task: string; model: string }> = {
  summarization: { task: "summarization", model: "Xenova/distilbart-cnn-6-6" },
  translation: { task: "translation", model: "Helsinki-NLP/opus-mt-en-id" },
  sentiment: {
    task: "sentiment-analysis",
    model: "Xenova/bert-base-multilingual-uncased-sentiment",
  },
  "image-classification": {
    task: "image-classification",
    model: "Xenova/vit-base-patch16-224",
  },
  "image-captioning": {
    task: "image-to-text",
    model: "Xenova/vit-gpt2-image-captioning",
  },
};

const pipes: Partial<Record<TaskKey, any>> = {};

async function getPipeline(
  key: TaskKey,
  device: "webgpu" | "wasm",
): Promise<any> {
  if (pipes[key]) return pipes[key]!;
  (self as { postMessage: (m: unknown) => void }).postMessage({
    status: "initiate",
    type: key,
  });
  const cfg = MODELS[key];
  const pipe = await pipeline(cfg.task as any, cfg.model, {
    device,
    progress_callback: (p: { status: string; progress?: number; file?: string }) => {
      if (p && p.status === "progress") {
        (self as { postMessage: (m: unknown) => void }).postMessage({
          status: "progress",
          type: key,
          data: p,
        });
      }
    },
  } as unknown as Parameters<typeof pipeline>[2]);
  pipes[key] = pipe;
  (self as { postMessage: (m: unknown) => void }).postMessage({
    status: "ready",
    type: key,
  });
  return pipe;
}

self.onmessage = async (e: MessageEvent) => {
  const { type, payload } = e.data as {
    type: TaskKey;
    payload: { text?: string; url?: string; device: "webgpu" | "wasm" };
  };
  try {
    const pipe = await getPipeline(type, payload.device);
    let output: unknown;
    switch (type) {
      case "summarization":
        output = await pipe(payload.text as string, {
          max_new_tokens: 200,
          min_length: 30,
          do_sample: false,
        });
        break;
      case "translation":
        output = await pipe(payload.text as string, { max_new_tokens: 200 });
        break;
      case "sentiment":
        output = await pipe(payload.text as string);
        break;
      case "image-classification":
        output = await pipe(payload.url as string);
        break;
      case "image-captioning":
        output = await pipe(payload.url as string);
        break;
    }
    (self as { postMessage: (m: unknown) => void }).postMessage({
      status: "complete",
      type,
      data: output,
    });
  } catch (err) {
    (self as { postMessage: (m: unknown) => void }).postMessage({
      status: "error",
      type,
      data: String(err),
    });
  }
};
