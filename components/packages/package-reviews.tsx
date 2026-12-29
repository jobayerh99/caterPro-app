import { getPackageReviews } from "@/lib/api/review";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

/** Public reviews + rating summary for a package (server-rendered, ISR-friendly). */
export async function PackageReviews({ packageId }: { packageId: string }) {
    let result;
    try {
        result = await getPackageReviews(packageId);
    } catch {
        return null;
    }

    const { data: reviews, summary } = result;

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    Customer reviews
                    {summary.reviewCount > 0 && (
                        <span className="ml-2 text-sm font-normal text-muted-foreground">
                            {summary.averageRating ?? "—"} ★ · {summary.reviewCount}{" "}
                            {summary.reviewCount === 1 ? "review" : "reviews"}
                        </span>
                    )}
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {reviews.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        No reviews yet. Customers can review this package after their event is completed.
                    </p>
                ) : (
                    reviews.map((review) => (
                        <div key={review._id} className="flex flex-col gap-1 border-b border-border pb-4 last:border-0 last:pb-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold">{review.customerName}</span>
                                <span className="text-sm text-accent-foreground" aria-label={`${review.rating} out of 5 stars`}>
                                    {"★".repeat(review.rating)}
                                    <span className="text-muted-foreground">{"★".repeat(5 - review.rating)}</span>
                                </span>
                                <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                            </div>
                            {review.comment && <p className="text-sm leading-relaxed">{review.comment}</p>}
                        </div>
                    ))
                )}
            </CardContent>
        </Card>
    );
}
