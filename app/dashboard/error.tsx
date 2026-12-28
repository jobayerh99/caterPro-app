"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/states/feedback-states";

/**
 * Dashboard segment error boundary. Catches render/data failures in
 * dashboard layouts and pages (including transient session/DB hiccups in
 * requireRole) and offers an in-place retry instead of Next's full-page
 * "server error" crash — which also unmounted the global Toaster.
 * The root layout (navbar, footer, Toaster) stays mounted.
 */
export default function DashboardError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("Dashboard segment error:", error.message);
    }, [error]);

    return (
        <main className="py-10">
            <ErrorState
                title="This dashboard page couldn't load"
                description="A temporary problem occurred while loading. Your work is safe — please try again."
                onRetry={reset}
            />
        </main>
    );
}
