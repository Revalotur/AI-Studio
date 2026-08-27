"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { AIShared } from "../hooks/useAIWorker";

interface ClassResult {
  label: string;
  score: number;
}

export function ImageTool({ ai }: { ai: AIShared }) {
  const [url, setUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [classes, setClasses] = useState<ClassResult[]>([]);
  const [busy, setBusy] = useState<"" | "caption" | "classify">("");
  const [error, setError] = useState<string | null>(null);

  const loadingCap = ai.loadingType === "image-captioning";
  const loadingCls = ai.loadingType === "image-classification";

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUrl(URL.createObjectURL(file));
    setCaption("");
    setClasses([]);
    setError(null);
  }

  async function runCaption() {
    if (!url) return;
    setBusy("caption");
    setError(null);
    try {
      const res = (await ai.run("image-captioning", { url })) as {
        generated_text: string;
      }[];
      setCaption(res?.[0]?.generated_text ?? "");
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy("");
    }
  }

  async function runClassify() {
    if (!url) return;
    setBusy("classify");
    setError(null);
    try {
      const res = (await ai.run("image-classification", { url })) as ClassResult[];
      setClasses(res ?? []);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy("");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Image AI</CardTitle>
        <CardDescription>
          Klasifikasi objek & buat caption gambar secara lokal.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="img-in">Pilih gambar</Label>
          <input
            id="img-in"
            type="file"
            accept="image/*"
            onChange={onFile}
            className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-primary-foreground"
          />
        </div>
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt="preview"
            className="max-h-56 rounded-md border object-contain"
          />
        )}
        <div className="flex gap-2">
          <Button onClick={runClassify} disabled={!url || busy !== "" || loadingCls}>
            {loadingCls ? "Memuat model…" : busy === "classify" ? "Memproses…" : "Klasifikasi"}
          </Button>
          <Button onClick={runCaption} disabled={!url || busy !== "" || loadingCap} variant="secondary">
            {loadingCap ? "Memuat model…" : busy === "caption" ? "Memproses…" : "Buat Caption"}
          </Button>
        </div>
        {(loadingCls || loadingCap) && ai.progress && (
          <div className="space-y-1">
            <Progress value={ai.progress.pct} />
            <p className="text-xs text-muted-foreground">
              {ai.progress.file} — {ai.progress.pct}%
            </p>
          </div>
        )}
        {error && <p className="text-sm text-red-500">{error}</p>}
        {caption && (
          <div className="space-y-2">
            <Label>Caption</Label>
            <div className="rounded-md border bg-muted/40 p-3 text-sm">{caption}</div>
          </div>
        )}
        {classes.length > 0 && (
          <div className="space-y-2">
            <Label>Top klasifikasi</Label>
            <div className="flex flex-wrap gap-2">
              {classes.slice(0, 5).map((c) => (
                <Badge key={c.label} variant="outline" className="text-sm">
                  {c.label} · {(c.score * 100).toFixed(1)}%
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
