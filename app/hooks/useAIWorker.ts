"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { detectWebGPU } from "@/lib/gpu";

export type Device = "webgpu" | "wasm";

export interface AIShared {
  device: Device;
  progress: { type: string; file: string; pct: number } | null;
  loadingType: string | null;
  run: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function useAIWorker(): AIShared {
  const worker = useRef<Worker | null>(null);
  const [device, setDevice] = useState<Device>("wasm");
  const [progress, setProgress] = useState<{
    type: string;
    file: string;
    pct: number;
  } | null>(null);
  const [loadingType, setLoadingType] = useState<string | null>(null);
  const resolvers = useRef<Map<string, (data: unknown) => void>>(new Map());
  const rejecters = useRef<Map<string, (err: unknown) => void>>(new Map());

  useEffect(() => {
    let w: Worker | null = null;
    detectWebGPU().then((ok) => setDevice(ok ? "webgpu" : "wasm"));
    w = new Worker(new URL("../worker.ts", import.meta.url), { type: "module" });
    w.onmessage = (e: MessageEvent) => {
      const { status, type, data } = e.data as {
        status: string;
        type: string;
        data: { file?: string; progress?: number };
      };
      if (status === "initiate") {
        setLoadingType(type);
        setProgress(null);
      } else if (status === "progress") {
        setLoadingType(type);
        setProgress({
          type,
          file: data.file ?? "",
          pct: Math.round(data.progress ?? 0),
        });
      } else if (status === "ready") {
        setLoadingType(null);
        setProgress(null);
      } else if (status === "complete") {
        setLoadingType(null);
        setProgress(null);
        resolvers.current.get(type)?.(data);
      } else if (status === "error") {
        setLoadingType(null);
        setProgress(null);
        rejecters.current.get(type)?.(data);
      }
    };
    worker.current = w;
    return () => {
      w?.terminate();
      worker.current = null;
    };
  }, []);

  const run = useCallback(
    (type: string, payload: Record<string, unknown>) => {
      return new Promise<unknown>((resolve, reject) => {
        resolvers.current.set(type, resolve);
        rejecters.current.set(type, reject);
        worker.current?.postMessage({ type, payload: { ...payload, device } });
      });
    },
    [device],
  );

  return { device, progress, loadingType, run };
}
