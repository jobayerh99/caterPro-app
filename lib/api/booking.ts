import { apiRequest } from "@/lib/api/client";
import type {
    Booking,
    BookingActionResponse,
    BookingListResponse,
    BookingStatus,
    CreateBookingPayload,
} from "@/lib/type/booking";
import type { ApiSuccessResponse } from "@/lib/type/package";

export const createBooking = (payload: CreateBookingPayload) =>
    apiRequest<ApiSuccessResponse>("/bookings", {
        method: "POST",
        body: JSON.stringify(payload),
    });

export const getMyBookings = (status?: BookingStatus, page = 1, limit = 20) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) params.set("status", status);
    return apiRequest<BookingListResponse>(`/bookings/my?${params.toString()}`);
};

export const getBookingById = (id: string) =>
    apiRequest<Booking>(`/bookings/${id}`);

export const cancelBooking = (id: string) =>
    apiRequest<BookingActionResponse>(`/bookings/${id}/cancel`, { method: "PATCH" });

export const getManagerBookings = (status?: BookingStatus, page = 1, limit = 20) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) params.set("status", status);
    return apiRequest<BookingListResponse>(`/bookings/manager?${params.toString()}`);
};

export const updateBookingDecision = (id: string, decision: "accept" | "reject") =>
    apiRequest<BookingActionResponse>(`/bookings/${id}/decision`, {
        method: "PATCH",
        body: JSON.stringify({ decision }),
    });

export const updateEventStatus = (id: string, status: BookingStatus) =>
    apiRequest<BookingActionResponse>(`/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
    });
