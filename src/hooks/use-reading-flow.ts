"use client";

import { useCallback } from "react";
import { useReadingStore } from "@/stores/reading-store";
import { useAuthStore } from "@/stores/auth-store";
import { useSseStream } from "@/hooks/use-sse-stream";

interface ReadingFlowResult {
  startReading: () => Promise<void>;
  submitSelection: (selectedIndices: number[]) => Promise<void>;
  startInterpretation: () => Promise<void>;
  reset: () => void;
  sseText: string;
  sseIsDone: boolean;
  sseError: string | null;
}

/** Orchestrates the full reading flow: API calls, phase transitions, SSE streaming */
export function useReadingFlow(): ReadingFlowResult {
  const { start: startSse, text: sseText, isDone: sseIsDone, error: sseError } = useSseStream();

  const startReading = useCallback(async () => {
    const { spreadType, send } = useReadingStore.getState();
    if (!spreadType) return;

    // Instead of shuffling right away, go to interactive card selecting phase
    send("SELECT_SPREAD");
  }, []);

  const submitSelection = useCallback(async (selectedIndices: number[]) => {
    const session = useAuthStore.getState().session;
    const { spreadType, question, send, setReadingId, setCards, setCardData } =
      useReadingStore.getState();

    if (!spreadType) return;

    send("SUBMIT_SELECTION");

    // Ensure the manifesting animation shows for at least 1.5 seconds
    const startTime = Date.now();

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (session?.access_token) {
      headers["Authorization"] = `Bearer ${session.access_token}`;
    }

    let res: Response;
    try {
      res = await fetch("/api/reading", {
        method: "POST",
        headers,
        body: JSON.stringify({ spread_type: spreadType, question, selected_indices: selectedIndices }),
      });
    } catch {
      send("API_ERROR");
      return;
    }

    if (!res.ok) {
      send("API_ERROR");
      return;
    }

    const data = await res.json();
    setReadingId(data.id);
    setCards(data.cards_drawn);

    // Fetch full card details for rendering
    try {
      const cardsRes = await fetch("/api/cards", { headers });
      if (cardsRes.ok) {
        const cardsData = await cardsRes.json();
        const drawnIds = new Set(data.cards_drawn.map((c: { card_id: number }) => c.card_id));
        setCardData(cardsData.cards.filter((c: { id: number }) => drawnIds.has(c.id)));
      }
    } catch {
      // non-fatal
    }

    // Delay if needed to respect minimum manifesting duration
    const elapsed = Date.now() - startTime;
    if (elapsed < 1500) {
      await new Promise(r => setTimeout(r, 1500 - elapsed));
    }

    send("CARDS_READY");
  }, []);

  const startInterpretation = useCallback(async () => {
    const session = useAuthStore.getState().session;
    const { readingId, send } = useReadingStore.getState();

    if (!readingId) return;

    send("START_INTERPRET");

    const token = session?.access_token;
    await startSse(
      "/api/reading/interpret",
      { reading_id: readingId, is_premium: true },
      token
    );
  }, [startSse]);

  const reset = useCallback(() => {
    useReadingStore.getState().reset();
    useReadingStore.getState().send("START");
  }, []);

  return { startReading, submitSelection, startInterpretation, reset, sseText, sseIsDone, sseError };
}
