import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

const badgeVariants = cva(
    "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
    {
        variants: {
            variant: {
                default: "border-transparent bg-primary text-primary-foreground",
                gold: "border-transparent bg-accent text-accent-foreground",
                secondary: "border-transparent bg-secondary text-secondary-foreground",
                outline: "border-border bg-background text-foreground",
            },
        },
        defaultVariants: { variant: "default" },
    }
);

export function Badge({
    className,
    variant,
    ...props
}: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
    return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
