"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { createReview, getMyReviewForBooking } from "@/lib/api/review";
import type { Review } from "@/lib/type/review";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";

/**
 * Customer review for a completed booking (shown only for completed
 * bookings). One review per booking is enforced by the backend; this form
 * loads any existing review first and never offers a second submission.
 */
export function BookingReviewForm({ bookingId }: { bookingId: string }) {
    const [existing, setExisting] = useState<Review | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [rating, setRating] = useState(0);
    const [hovered, setHovered] = useState(0);
    const [comment, setComment] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const review = await getMyReviewForBooking(bookingId);
                if (!cancelled) setExisting(review);
            } catch (err) {
                const status = (err as { status?: number } | null)?.status;
                if (!cancelled && status !== 404) setLoadFailed(true);
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [bookingId]);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isSubmitting || rating < 1 || rating > 5) return;
        setIsSubmitting(true);
        setError("");
        try {
            const result = await createReview({ bookingId, rating, comment: comment.trim() || undefined });
            setExisting(result.review);
            toast.success("Thank you! Your review was submitted.");
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to submit review.";
            setError(message);
            toast.error("Could not submit review", { description: message });
        } finally {
            setIsSubmitting(false);
        }
    }

    if (isLoading) {
        return (
            <Card>
                <CardContent className="py-6 text-sm text-muted-foreground">Loading review options…</CardContent>
            </Card>
        );
    }

    if (existing) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Your review</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                    <p className="text-accent-foreground" aria-label={`${existing.rating} out of 5 stars`}>
                        {"★".repeat(existing.rating)}
                        <span className="text-muted-foreground">{"★".repeat(5 - existing.rating)}</span>
                    </p>
                    {existing.comment && <p className="text-sm leading-relaxed">{existing.comment}</p>}
                    <p className="text-xs text-muted-foreground">Thanks for sharing your experience.</p>
                </CardContent>
            </Card>
        );
    }

    if (loadFailed) {
        return (
            <Card>
                <CardContent className="py-6 text-sm text-muted-foreground">
                    Could not load review options right now. Please refresh the page to try again.
                </CardContent>
            </Card>
        );
    }

    const shownRating = hovered || rating;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Rate your event</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                    <div>
                        <span id="review-rating-label" className="text-sm font-medium">
                            Your rating
                        </span>
                        <div className="mt-1 flex gap-1" role="radiogroup" aria-labelledby="review-rating-label">
                            {[1, 2, 3, 4, 5].map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    role="radio"
                                    aria-checked={rating === value}
                                    aria-label={`${value} star${value === 1 ? "" : "s"}`}
                                    disabled={isSubmitting}
                                    onClick={() => setRating(value)}
                                    onMouseEnter={() => setHovered(value)}
                                    onMouseLeave={() => setHovered(0)}
                                    onFocus={() => setHovered(value)}
                                    onBlur={() => setHovered(0)}
                                    className="rounded-md px-1 text-3xl leading-none outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                                >
                                    <span className={value <= shownRating ? "text-accent-foreground" : "text-muted-foreground"}>★</span>
                                </button>
                            ))}
                        </div>
                        {rating === 0 && <p className="mt-1 text-xs text-muted-foreground">Select 1 to 5 stars.</p>}
                    </div>

                    <FormField id="review-comment" label="Comment (optional)">
                        <Textarea
                            id="review-comment"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            maxLength={500}
                            placeholder="Tell other customers about your experience…"
                            disabled={isSubmitting}
                        />
                    </FormField>

                    {error && (
                        <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                            {error}
                        </p>
                    )}

                    <div>
                        <Button type="submit" disabled={isSubmitting || rating < 1}>
                            {isSubmitting ? "Submitting…" : "Submit review"}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
