import { apiRequest } from "@/lib/api/client";
import type {
    AssistantChatRequest,
    AssistantChatResponse,
    AssistantHistoryItem,
} from "@/lib/type/assistant";

// The chat history sent to the backend is bounded (last 12 messages) — the
// backend re-validates roles and lengths, so the client never sends more.
const MAX_HISTORY_ITEMS = 12;

// Client-side deadline: comfortably above the backend's 45s Gemini timeout,
// so a valid slow response is never aborted while a hung request still ends.
const REQUEST_TIMEOUT_MS = 55_000;
const TRANSIENT_STATUSES = new Set([429, 502, 503, 504]);

function isTransient(error: unknown): boolean {
    if (error instanceof DOMException && error.name === "AbortError") return true;
    if (error instanceof TypeError) return true; // network/fetch failure
    const status = (error as { status?: number } | null)?.status;
    return typeof status === "number" && TRANSIENT_STATUSES.has(status);
}

async function sendOnce(payload: AssistantChatRequest): Promise<AssistantChatResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
        return await apiRequest<AssistantChatResponse>("/assistant/chat", {
            method: "POST",
            body: JSON.stringify(payload),
            signal: controller.signal,
        });
    } finally {
        clearTimeout(timer);
    }
}

export async function sendAssistantMessage(
    message: string,
    history: AssistantHistoryItem[] = []
): Promise<AssistantChatResponse> {
    const payload: AssistantChatRequest = {
        message,
        history: history.slice(-MAX_HISTORY_ITEMS),
    };

    try {
        return await sendOnce(payload);
    } catch (error) {
        // Exactly one bounded retry, only for genuinely transient failures
        // (network error, our own abort, 429/502/503/504). Auth (401/403) and
        // validation (400) failures are permanent and never auto-retried.
        if (!isTransient(error)) throw error;
        await new Promise((resolve) => setTimeout(resolve, 800));
        return sendOnce(payload);
    }
}
