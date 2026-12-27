/**
 * Lightweight CSS visualizations (no charting dependency exists in this
 * project). Values come entirely from backend aggregations; the frontend
 * only zero-fills missing months for display continuity.
 */
export function lastSixMonths(): string[] {
    const months: string[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
        months.push(d.toISOString().slice(0, 7));
    }
    return months;
}

export function formatMonth(month: string) {
    const [year, m] = month.split("-");
    const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${names[Number(m) - 1] ?? m} ${year}`;
}

export function BarChart({
    label,
    points,
    formatValue,
}: {
    label: string;
    points: { label: string; value: number }[];
    formatValue: (value: number) => string;
}) {
    const max = Math.max(...points.map((p) => p.value), 0);

    return (
        <div role="img" aria-label={`${label}: ${points.map((p) => `${p.label} ${formatValue(p.value)}`).join(", ")}`}>
            <div className="flex h-40 items-end gap-2">
                {points.map((point) => (
                    <div key={point.label} className="flex flex-1 flex-col items-center gap-1.5">
                        <span className="text-xs font-medium">{formatValue(point.value)}</span>
                        <div
                            className="w-full max-w-10 rounded-t-md bg-primary transition-all"
                            style={{ height: `${max === 0 ? 2 : Math.max(4, (point.value / max) * 100)}%` }}
                        />
                        <span className="text-xs text-muted-foreground">{point.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function HorizontalBars({
    label,
    rows,
}: {
    label: string;
    rows: { label: string; value: number }[];
}) {
    const max = Math.max(...rows.map((r) => r.value), 0);

    return (
        <div role="img" aria-label={`${label}: ${rows.map((r) => `${r.label} ${r.value}`).join(", ")}`} className="flex flex-col gap-2.5">
            {rows.map((row) => (
                <div key={row.label} className="flex items-center gap-3 text-sm">
                    <span className="w-36 shrink-0 truncate">{row.label}</span>
                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div
                            className="h-full rounded-full bg-accent transition-all"
                            style={{ width: `${max === 0 ? 0 : (row.value / max) * 100}%` }}
                        />
                    </div>
                    <span className="w-10 shrink-0 text-right font-medium">{row.value}</span>
                </div>
            ))}
        </div>
    );
}
