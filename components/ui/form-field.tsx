import type { ReactNode } from "react";

interface FormFieldProps {
    id: string;
    label: string;
    hint?: string;
    error?: string;
    children: ReactNode;
}

export function FormField({ id, label, hint, error, children }: FormFieldProps) {
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-sm font-medium">
                {label}
            </label>
            {children}
            {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
            {error && (
                <p role="alert" className="text-xs font-medium text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}
