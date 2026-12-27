import { cn } from "@/lib/utils";
import type { SectionHeadingProps } from "@/lib/type/ui";
import { Badge } from "@/components/ui/badge";

export function SectionHeading({ eyebrow, title, description, align = "center" }: SectionHeadingProps) {
    return (
        <div
            className={cn(
                "flex flex-col gap-3",
                align === "center" ? "items-center text-center" : "items-start text-left"
            )}
        >
            {eyebrow && <Badge variant="gold">{eyebrow}</Badge>}
            <h2 className="max-w-2xl font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                {title}
            </h2>
            {description && (
                <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">{description}</p>
            )}
        </div>
    );
}
