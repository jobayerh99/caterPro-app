"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ErrorState } from "@/components/states/feedback-states";
import { Button } from "@/components/ui/button";

/**
 * Dashboard segment error boundary. Catches render/data failures in
 * dashboard layouts and pages (including transient session/DB hiccups in
 * requireRole) and offers an in-place retry instead of Next's full-page
 * "server error" crash — which also unmounted the global Toaster.
 * The root layout (navbar, footer, Toaster) stays mounted.
 * Authorization outcomes (redirects to sign-in / /unauthorized) are not
 * errors and never reach this boundary.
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
        <main className="flex flex-col gap-4 py-10">
            <ErrorState
                title="This dashboard page couldn't load"
                description="A temporary problem occurred while loading. Your work is safe — please try again."
                onRetry={reset}
            />
            {error.digest && (
                <p className="text-center text-xs text-muted-foreground">
                    Reference: <span className="font-mono">{error.digest}</span>
                </p>
            )}
            <div className="flex justify-center">
                <Link href="/sign-in">
                    <Button variant="outline">Go to sign-in</Button>
                </Link>
            </div>
        </main>
    );
}
