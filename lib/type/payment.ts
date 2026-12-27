import type { BookingStatus, PaymentStatus } from "@/lib/type/booking";

export interface PaymentBookingSummary {
    packageName: string;
    eventDate: string;
    eventType: string;
    guestCount: number;
}

export interface PaymentRecord {
    _id: string;
    bookingId: string;
    customerId: string;
    managerId: string;
    packageId?: string;
    amount: number;
    currency: string;
    amountMinor?: number;
    paymentMethod?: string;
    paymentStatus: PaymentStatus;
    stripePaymentStatus?: string;
    stripeCheckoutSessionId?: string | null;
    stripePaymentIntentId?: string | null;
    customerEmail?: string;
    paidAt?: string | null;
    failureReason?: string;
    createdAt: string;
    updatedAt?: string;
    customer?: { name: string; email?: string } | null;
    manager?: { name: string } | null;
    booking?: PaymentBookingSummary | null;
}

export interface CheckoutSessionResponse {
    url: string;
    sessionId: string;
    paymentId: string;
    reused?: boolean;
}

export interface CheckoutVerifyResponse {
    verified: boolean;
    alreadyVerified: boolean;
    message: string;
    payment: PaymentRecord;
    booking: {
        _id: string;
        status: BookingStatus;
        paymentStatus: PaymentStatus;
    };
}

export interface BookingPaymentStatusResponse {
    booking: {
        _id: string;
        status: BookingStatus;
        paymentStatus: PaymentStatus;
        totalAmount: number;
        pricePerPerson: number;
        guestCount: number;
        currency: string;
    };
    payment: PaymentRecord | null;
}

export interface PaymentListResponse {
    data: PaymentRecord[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
