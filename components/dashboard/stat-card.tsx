import type { StatCardProps } from "@/lib/type/ui";
import { Card, CardContent } from "@/components/ui/card";

export function StatCard({ label, value, hint }: StatCardProps) {
    return (
        <Card className="transition-shadow hover:shadow-md">
            <CardContent className="flex flex-col gap-1 p-5">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
                <p className="font-heading text-2xl font-semibold">{value}</p>
                {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
            </CardContent>
        </Card>
    );
}

/** Responsive stat grid used by all three dashboards (features land in Phase 7/8). */
export function StatGrid({ children }: { children: React.ReactNode }) {
    return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>;
}
