"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import type { AIShared } from "../hooks/useAIWorker";

export function Translate({ ai }: { ai: AIShared }) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loading = ai.loadingType === "translation";

  async function handle() {
    if (!input.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = (await ai.run("translation", { text: input })) as {
        translation_text: string;
      }[];
      setOutput(res?.[0]?.translation_text ?? "");
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Translator (EN → ID)</CardTitle>
        <CardDescription>
          Terjemahkan teks Inggris ke Indonesia, on-device tanpa API.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="tr-in">Teks (English)</Label>
          <Textarea
            id="tr-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type something in English…"
            rows={6}
          />
        </div>
        <Button onClick={handle} disabled={busy || loading || !input.trim()}>
          {loading ? "Memuat model…" : busy ? "Menerjemahkan…" : "Terjemahkan"}
        </Button>
        {loading && ai.progress && (
          <div className="space-y-1">
            <Progress value={ai.progress.pct} />
            <p className="text-xs text-muted-foreground">
              {ai.progress.file} — {ai.progress.pct}%
            </p>
          </div>
        )}
        {error && <p className="text-sm text-red-500">{error}</p>}
        {output && (
          <div className="space-y-2">
            <Label>Hasil (Indonesia)</Label>
            <div className="whitespace-pre-wrap rounded-md border bg-muted/40 p-3 text-sm">
              {output}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
