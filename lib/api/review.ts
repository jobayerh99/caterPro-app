import { apiRequest } from "@/lib/api/client";
import type {
    CreateReviewPayload,
    CreateReviewResponse,
    PackageReviewsResponse,
    Review,
} from "@/lib/type/review";

/** Customer only: submit a review for an owned, completed booking. */
export const createReview = (payload: CreateReviewPayload) =>
    apiRequest<CreateReviewResponse>("/reviews", {
        method: "POST",
        body: JSON.stringify(payload),
    });

/** Customer only: the caller's own review for one of their bookings (404 when none). */
export const getMyReviewForBooking = (bookingId: string) =>
    apiRequest<Review>(`/reviews/booking/${bookingId}`, {
        next: { revalidate: 0 },
    });

/** Public: reviews + rating summary for a package. */
export const getPackageReviews = (packageId: string) =>
    apiRequest<PackageReviewsResponse>(`/reviews/package/${packageId}`, {
        next: { revalidate: 60 },
    });
