import { apiRequest } from "@/lib/api/client";
import type {
    AssistantChatRequest,
    AssistantChatResponse,
    AssistantHistoryItem,
} from "@/lib/type/assistant";

// The chat history sent to the backend is bounded (last 12 messages) — the
// backend re-validates roles and lengths, so the client never sends more.
const MAX_HISTORY_ITEMS = 12;

export const sendAssistantMessage = (
    message: string,
    history: AssistantHistoryItem[] = []
): Promise<AssistantChatResponse> => {
    const payload: AssistantChatRequest = {
        message,
        history: history.slice(-MAX_HISTORY_ITEMS),
    };

    return apiRequest<AssistantChatResponse>("/assistant/chat", {
        method: "POST",
        body: JSON.stringify(payload),
    });
};
