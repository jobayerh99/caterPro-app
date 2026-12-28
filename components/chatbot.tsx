"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";

import { toast } from "sonner";
import { sendAssistantMessage } from "@/lib/api/assistant";
import type { AssistantRecommendation, AssistantRole } from "@/lib/type/assistant";

interface ChatMessage {
    role: AssistantRole;
    content: string;
    recommendations?: AssistantRecommendation[];
}

const MAX_MESSAGE_LENGTH = 1000;

const SUGGESTED_PROMPTS = [
    "Recommend a wedding package for 100 guests under $2000",
    "What menu items do your packages include?",
    "When can I pay for my booking?",
];

const INITIAL_MESSAGE: ChatMessage = {
    role: "assistant",
    content:
        "Hello! I'm the CaterPro Assistant. Ask me about catering packages, menus, booking steps, or payment — tell me your event type, guest count, and budget and I'll suggest matching packages.",
};

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [failedMessage, setFailedMessage] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    // নতুন message এলে chat window-এর সর্বশেষ message-এ scroll করবে
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    const sendMessage = async (text: string, options?: { isRetry?: boolean }) => {
        const trimmed = text.trim();

        if (!trimmed || isLoading) return;

        // On retry the failed user message is already the last entry in
        // `messages`: exclude it from history and do not append a duplicate —
        // resend it as the current message with the correct prior history.
        const historySource = options?.isRetry ? messages.slice(0, -1) : messages;
        const history = historySource.map((message) => ({
            role: message.role,
            content: message.content,
        }));

        if (!options?.isRetry) {
            setMessages((previous) => [...previous, { role: "user", content: trimmed }]);
        }
        setError("");
        setFailedMessage("");
        setIsLoading(true);

        try {
            const data = await sendAssistantMessage(trimmed, history);

            setMessages((previous) => [
                ...previous,
                {
                    role: "assistant",
                    content: data.reply,
                    recommendations: data.recommendations?.length
                        ? data.recommendations
                        : undefined,
                },
            ]);
        } catch (err) {
            setFailedMessage(trimmed);
            const message =
                err instanceof Error
                    ? err.message
                    : "Sorry, the assistant could not respond. Please try again.";
            setError(message);
            toast.error("Assistant unavailable", { description: message });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        void sendMessage(input);
        setInput("");
    };

    const handleRetry = () => {
        if (failedMessage && !isLoading) void sendMessage(failedMessage, { isRetry: true });
    };

    return (
        <>
            {isOpen && (
                <section className="fixed right-4 bottom-20 z-50 flex h-[min(520px,75vh)] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xl">
                    <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
                        <div>
                            <h3 className="font-semibold">CaterPro Assistant</h3>
                            <p className="text-xs text-primary-foreground/70">
                                Packages, menus, bookings &amp; payment help
                            </p>
                        </div>
                        <button type="button" onClick={() => setIsOpen(false)} aria-label="Close chat">
                            ✕
                        </button>
                    </div>

                    <div className="flex-1 space-y-3 overflow-y-auto p-3">
                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm ${
                                    message.role === "user"
                                        ? "ml-auto bg-primary text-primary-foreground"
                                        : "bg-muted text-foreground"
                                }`}
                            >
                                {message.content}

                                {message.recommendations?.map((pkg) => (
                                    <Link
                                        key={pkg._id}
                                        href={`/packages/${pkg._id}`}
                                        className="mt-2 flex gap-2 rounded-lg border bg-card p-2 text-card-foreground no-underline transition hover:border-primary"
                                    >
                                        {pkg.image && (
                                            // eslint-disable-next-line @next/next/no-img-element -- package images are external ImgBB URLs
                                            <img
                                                src={pkg.image}
                                                alt={pkg.name}
                                                className="h-12 w-12 shrink-0 rounded-md object-cover"
                                            />
                                        )}
                                        <span className="min-w-0">
                                            <span className="block truncate font-semibold">{pkg.name}</span>
                                            <span className="block text-xs text-muted-foreground">
                                                {pkg.categoryName ? `${pkg.categoryName} · ` : ""}
                                                ${pkg.pricePerPerson}/person · min {pkg.minGuestCount} guests
                                            </span>
                                            {pkg.estimatedTotal !== null && (
                                                <span className="block text-xs font-medium text-primary">
                                                    Estimated total: ${pkg.estimatedTotal}
                                                </span>
                                            )}
                                            {pkg.menuItems.length > 0 && (
                                                <span className="mt-1 block text-xs text-muted-foreground">
                                                    {pkg.menuItems.map((item) => item.name).join(", ")}
                                                </span>
                                            )}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        ))}

                        {messages.length <= 1 && !isLoading && (
                            <div className="flex flex-wrap gap-2">
                                {SUGGESTED_PROMPTS.map((prompt) => (
                                    <button
                                        key={prompt}
                                        type="button"
                                        onClick={() => void sendMessage(prompt)}
                                        className="rounded-full border border-primary/40 px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary hover:text-primary-foreground"
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        )}

                        {isLoading && (
                            <p className="text-sm text-muted-foreground">CaterPro Assistant is typing…</p>
                        )}

                        {error && (
                            <div className="space-y-2">
                                <p className="text-sm text-destructive">{error}</p>
                                {failedMessage && (
                                    <button
                                        type="button"
                                        onClick={handleRetry}
                                        disabled={isLoading}
                                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                                    >
                                        Retry
                                    </button>
                                )}
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={handleSubmit} className="flex gap-2 border-t p-3">
                        <input
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            placeholder="Ask about packages, menus, payment…"
                            maxLength={MAX_MESSAGE_LENGTH}
                            className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || isLoading}
                            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                        >
                            {isLoading ? "Sending..." : "Send"}
                        </button>
                    </form>
                </section>
            )}

            <button
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                className="fixed right-4 bottom-4 z-50 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-lg"
            >
                {isOpen ? "Close Chat" : "Chat with us"}
            </button>
        </>
    );
}
