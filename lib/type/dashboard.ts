import type { Booking } from "@/lib/type/booking";

export interface CustomerDashboardStats {
    totalBookings: number;
    pendingRequests: number;
    confirmedBookings: number;
    upcomingBookings: number;
    completedEvents: number;
    totalAmountPaid: number;
    recentBookings: Booking[];
}

export interface ManagerDashboardStats {
    totalPackages: number;
    totalBookingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalRevenueReceived: number;
    paidBookings: number;
    completedAwaitingPayment: number;
    pendingPaymentAmount: number;
}
