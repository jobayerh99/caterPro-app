import { cn } from "@/lib/utils";
import type { InputHTMLAttributes } from "react";

export function Input({ className, type = "text", ...props }: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            type={type}
            data-slot="input"
            className={cn(
                "flex h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
                className
            )}
            {...props}
        />
    );
}
