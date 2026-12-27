import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function EmptyState({
    title,
    description,
    action,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <Card className="flex flex-col items-center gap-2 border-dashed px-6 py-12 text-center shadow-none">
            <h3 className="font-heading text-lg font-semibold">{title}</h3>
            {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
            {action && <div className="mt-2">{action}</div>}
        </Card>
    );
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
    return (
        <div className="flex items-center justify-center gap-3 py-12" role="status" aria-live="polite">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-primary" />
            <p className="text-sm text-muted-foreground">{label}</p>
        </div>
    );
}

export function ErrorState({
    title = "Something went wrong",
    description,
    onRetry,
}: {
    title?: string;
    description?: string;
    onRetry?: () => void;
}) {
    return (
        <Card className="flex flex-col items-center gap-2 border-destructive/30 px-6 py-12 text-center shadow-none">
            <h3 className="font-heading text-lg font-semibold text-destructive">{title}</h3>
            {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
            {onRetry && (
                <Button type="button" variant="outline" className="mt-2" onClick={onRetry}>
                    Try again
                </Button>
            )}
        </Card>
    );
}
