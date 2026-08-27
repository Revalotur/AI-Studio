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
import { Badge } from "@/components/ui/badge";
import type { AIShared } from "../hooks/useAIWorker";

interface SentimentResult {
  label: string;
  score: number;
}

export function Sentiment({ ai }: { ai: AIShared }) {
  const [input, setInput] = useState("");
  const [results, setResults] = useState<SentimentResult[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loading = ai.loadingType === "sentiment";

  async function handle() {
    if (!input.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = (await ai.run("sentiment", { text: input })) as SentimentResult[];
      setResults(res ?? []);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sentiment Analyzer</CardTitle>
        <CardDescription>
          Deteksi tone teks (multibahasa, termasuk Indonesia).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="se-in">Teks</Label>
          <Textarea
            id="se-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tulis kalimat, misal: Aplikasi ini sangat membantu dan cepat!"
            rows={5}
          />
        </div>
        <Button onClick={handle} disabled={busy || loading || !input.trim()}>
          {loading ? "Memuat model…" : busy ? "Menganalisis…" : "Analisis"}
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
        {results.length > 0 && (
          <div className="space-y-2">
            <Label>Hasil</Label>
            <div className="flex flex-wrap gap-2">
              {results.map((r) => (
                <Badge key={r.label} variant="secondary" className="text-sm">
                  {r.label} · {(r.score * 100).toFixed(1)}%
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
