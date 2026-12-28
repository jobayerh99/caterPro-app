/** Roles accepted by POST /assistant/chat (mirrors the backend validator). */
export type AssistantRole = "user" | "assistant";

export interface AssistantHistoryItem {
    role: AssistantRole;
    content: string;
}

export interface AssistantChatRequest {
    message: string;
    history?: AssistantHistoryItem[];
}

/**
 * A package recommendation as verified by the backend against MongoDB.
 * name/image/price/menu data always come from the database record —
 * never from model-generated text.
 */
export interface AssistantRecommendation {
    _id: string;
    name: string;
    image: string;
    categoryName: string | null;
    pricePerPerson: number;
    minGuestCount: number;
    /** Backend-calculated pricePerPerson × guestCount, when guest count is known. */
    estimatedTotal: number | null;
    menuItems: { name: string; foodCategory: string }[];
}

export interface AssistantChatResponse {
    reply: string;
    recommendations: AssistantRecommendation[];
}
