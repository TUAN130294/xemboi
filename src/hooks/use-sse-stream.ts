"use client";

import { useState, useCallback } from "react";

interface SseStreamState {
  text: string;
  isDone: boolean;
  error: string | null;
}

interface SseStreamResult extends SseStreamState {
  start: (url: string, body: object, token?: string) => Promise<void>;
}

/** Consumes SSE streams via fetch + ReadableStream (supports POST, unlike EventSource) */
export function useSseStream(): SseStreamResult {
  const [state, setState] = useState<SseStreamState>({
    text: "",
    isDone: false,
    error: null,
  });

  const start = useCallback(async (url: string, body: object, token?: string) => {
    setState({ text: "", isDone: false, error: null });

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      setState((s) => ({ ...s, error: msg }));
      return;
    }

    if (!res.ok || !res.body) {
      setState((s) => ({ ...s, error: `Request failed: ${res.status}` }));
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const chunk of lines) {
          if (!chunk.startsWith("data: ")) continue;
          const jsonStr = chunk.slice(6).trim();
          if (!jsonStr) continue;

          let parsed: { token?: string; done?: boolean };
          try {
            parsed = JSON.parse(jsonStr);
          } catch {
            continue;
          }

          if (parsed.token) {
            setState((s) => ({ ...s, text: s.text + parsed.token }));
          }
          if (parsed.done) {
            setState((s) => ({ ...s, isDone: true }));
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Stream read error";
      setState((s) => ({ ...s, error: msg }));
    }
  }, []);

  return { ...state, start };
}
