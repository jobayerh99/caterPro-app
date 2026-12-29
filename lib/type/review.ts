export interface Review {
    _id: string;
    bookingId: string;
    packageId: string;
    rating: number;
    comment: string;
    customerName: string;
    createdAt: string;
}

export interface PackageReviewsResponse {
    data: Review[];
    summary: {
        averageRating: number | null;
        reviewCount: number;
    };
}

export interface CreateReviewPayload {
    bookingId: string;
    rating: number;
    comment?: string;
}

export interface CreateReviewResponse {
    success: boolean;
    message: string;
    review: Review;
}
