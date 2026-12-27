import { apiRequest } from "@/lib/api/client";
import type { PaymentStatus } from "@/lib/type/booking";
import type {
    BookingPaymentStatusResponse,
    CheckoutSessionResponse,
    CheckoutVerifyResponse,
    PaymentListResponse,
} from "@/lib/type/payment";

function withPaymentParams(base: string, params: { paymentStatus?: PaymentStatus; page?: number; limit?: number }) {
    const search = new URLSearchParams();
    if (params.paymentStatus) search.set("paymentStatus", params.paymentStatus);
    if (params.page) search.set("page", String(params.page));
    if (params.limit) search.set("limit", String(params.limit));
    const suffix = search.toString();
    return suffix ? `${base}?${suffix}` : base;
}

export const createCheckoutSession = (bookingId: string) =>
    apiRequest<CheckoutSessionResponse>("/payments/checkout-session", {
        method: "POST",
        body: JSON.stringify({ bookingId }),
    });

export const verifyCheckoutSession = (sessionId: string) =>
    apiRequest<CheckoutVerifyResponse>("/payments/checkout-verify", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
    });

export const getBookingPaymentStatus = (bookingId: string) =>
    apiRequest<BookingPaymentStatusResponse>(`/payments/booking/${bookingId}/status`);

// Explicit state-changing reconciliation with Stripe (the GET above is read-only).
export const syncBookingPayment = (bookingId: string) =>
    apiRequest<BookingPaymentStatusResponse>(`/payments/booking/${bookingId}/sync`, { method: "POST" });

export const getMyPayments = (params: { paymentStatus?: PaymentStatus; page?: number; limit?: number } = {}) =>
    apiRequest<PaymentListResponse>(
        withPaymentParams("/payments/my", { page: params.page ?? 1, limit: params.limit ?? 20, ...params })
    );

export const getManagerPayments = (params: { paymentStatus?: PaymentStatus; page?: number; limit?: number } = {}) =>
    apiRequest<PaymentListResponse>(
        withPaymentParams("/payments/manager", { page: params.page ?? 1, limit: params.limit ?? 20, ...params })
    );
