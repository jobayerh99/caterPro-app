import type { MenuItem } from "@/lib/type/package";

export const BOOKING_STATUSES = [
    "pending",
    "confirmed",
    "rejected",
    "cancelled",
    "preparation",
    "in_progress",
    "completed",
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export const EVENT_TYPES = [
    "Wedding",
    "Birthday",
    "Corporate Event",
    "Anniversary",
    "Graduation",
    "Other",
] as const;

export interface PackageSnapshot {
    name: string;
    description: string;
    image: string;
    categoryId: string;
    categoryName: string;
    pricePerPerson: number;
    minGuestCount: number;
    menuItems: MenuItem[];
}

interface BookingPerson {
    name: string;
    image: string;
    email?: string;
}

export interface Booking {
    _id: string;
    customerId: string;
    managerId: string;
    packageId: string;
    packageSnapshot: PackageSnapshot;
    eventType: string;
    eventDate: string;
    eventLocation: string;
    guestCount: number;
    specialInstructions: string;
    pricePerPerson: number;
    totalAmount: number;
    currency: string;
    status: BookingStatus;
    paymentStatus: PaymentStatus;
    createdAt: string;
    updatedAt?: string;
    /** Attached by the backend: manager info on customer views. */
    manager?: BookingPerson;
    /** Attached by the backend: customer info on manager views. */
    customer?: BookingPerson;
}

export interface CreateBookingPayload {
    packageId: string;
    eventType: string;
    eventDate: string;
    eventLocation: string;
    guestCount: number;
    specialInstructions?: string;
}

export interface BookingListResponse {
    data: Booking[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export interface BookingActionResponse {
    success: boolean;
    message: string;
}

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
    pending: "Pending",
    confirmed: "Confirmed",
    rejected: "Rejected",
    cancelled: "Cancelled",
    preparation: "In Preparation",
    in_progress: "In Progress",
    completed: "Completed",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
    pending: "Payment Pending",
    paid: "Paid",
    failed: "Payment Failed",
    refunded: "Refunded",
};

/** The only valid forward event-progress transitions (mirrors the backend). */
export const NEXT_EVENT_STATUS: Partial<Record<BookingStatus, BookingStatus>> = {
    confirmed: "preparation",
    preparation: "in_progress",
    in_progress: "completed",
};
