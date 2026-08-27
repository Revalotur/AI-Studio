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

export function Summarize({ ai }: { ai: AIShared }) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loading = ai.loadingType === "summarization";

  async function handle() {
    if (!input.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = (await ai.run("summarization", { text: input })) as {
        summary_text: string;
      }[];
      setOutput(res?.[0]?.summary_text ?? "");
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Summarizer</CardTitle>
        <CardDescription>
          Ringkas teks panjang jadi singkat. Model berjalan 100% di browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="sum-in">Teks</Label>
          <Textarea
            id="sum-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tempel artikel atau paragraf panjang di sini…"
            rows={8}
          />
        </div>
        <Button onClick={handle} disabled={busy || loading || !input.trim()}>
          {loading ? "Memuat model…" : busy ? "Memproses…" : "Ringkas"}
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
            <Label>Hasil ringkasan</Label>
            <div className="whitespace-pre-wrap rounded-md border bg-muted/40 p-3 text-sm">
              {output}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
