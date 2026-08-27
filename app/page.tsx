"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useAIWorker } from "./hooks/useAIWorker";
import { Summarize } from "./components/Summarize";
import { Translate } from "./components/Translate";
import { Sentiment } from "./components/Sentiment";
import { ImageTool } from "./components/ImageTool";

export default function Home() {
  const ai = useAIWorker();
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">On-Device AI Studio</h1>
          <p className="text-sm text-muted-foreground">
            Semua AI jalan di browser kamu. Gratis, privat, tanpa server & tanpa API key.
          </p>
        </div>
        <Badge variant="outline">{ai.device === "webgpu" ? "WebGPU" : "WASM"}</Badge>
      </div>
      <Tabs defaultValue="summarize">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="summarize">Summarize</TabsTrigger>
          <TabsTrigger value="translate">Translate</TabsTrigger>
          <TabsTrigger value="sentiment">Sentiment</TabsTrigger>
          <TabsTrigger value="image">Image</TabsTrigger>
        </TabsList>
        <TabsContent value="summarize">
          <Summarize ai={ai} />
        </TabsContent>
        <TabsContent value="translate">
          <Translate ai={ai} />
        </TabsContent>
        <TabsContent value="sentiment">
          <Sentiment ai={ai} />
        </TabsContent>
        <TabsContent value="image">
          <ImageTool ai={ai} />
        </TabsContent>
      </Tabs>
    </main>
  );
}
