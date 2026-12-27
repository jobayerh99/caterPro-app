import Link from "next/link";
interface PaginationProps {
    page: number;
    totalPages: number;
    /** Builds the href for a given page (preserving active filters). */
    hrefForPage: (page: number) => string;
}

export function Pagination({ page, totalPages, hrefForPage }: PaginationProps) {
    if (totalPages <= 1) return null;

    const linkClassName =
        "inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold transition-colors hover:bg-secondary";

    return (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-2">
            {page > 1 ? (
                <Link href={hrefForPage(page - 1)} className={linkClassName} aria-label="Previous page">
                    Previous
                </Link>
            ) : (
                <span className="px-3 py-2 text-sm font-medium text-muted-foreground" aria-disabled="true">
                    Previous
                </span>
            )}

            <span className="text-sm text-muted-foreground" aria-current="page">
                Page {page} of {totalPages}
            </span>

            {page < totalPages ? (
                <Link href={hrefForPage(page + 1)} className={linkClassName} aria-label="Next page">
                    Next
                </Link>
            ) : (
                <span className="px-3 py-2 text-sm font-medium text-muted-foreground" aria-disabled="true">
                    Next
                </span>
            )}
        </nav>
    );
}
