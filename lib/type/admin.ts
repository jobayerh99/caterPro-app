import type { Booking, BookingStatus, PaymentStatus } from "@/lib/type/booking";
import type { CateringPackage } from "@/lib/type/package";

export interface MonthlyPoint {
    month: string;
    count?: number;
    amount?: number;
}

export interface PopularCategory {
    categoryId: string;
    name: string;
    packageCount: number;
}

export interface AdminDashboardStats {
    totalUsers: number;
    totalCustomers: number;
    totalManagers: number;
    totalAdmins: number;
    totalPackages: number;
    totalBookings: number;
    pendingBookingRequests: number;
    completedEvents: number;
    totalRevenueReceived: number;
    completedAwaitingPayment: number;
    bookingStatusDistribution: Partial<Record<BookingStatus, number>>;
    monthlyBookings: MonthlyPoint[];
    monthlyRevenue: MonthlyPoint[];
    popularCategories: PopularCategory[];
}

export interface AdminUserListParams {
    role?: "customer" | "manager" | "admin";
    search?: string;
    status?: "active" | "inactive";
    page?: number;
    limit?: number;
}

export interface AdminPackage extends CateringPackage {
    categoryName: string | null;
    manager: { name: string; image: string } | null;
}

export interface AdminBooking extends Omit<Booking, "customer" | "manager"> {
    customer: { name: string; email?: string; image: string } | null;
    manager: { name: string; image: string } | null;
}

export interface AdminBookingsParams {
    search?: string;
    manager?: string;
    customer?: string;
    status?: BookingStatus;
    paymentStatus?: PaymentStatus;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
}

export interface Transaction {
    _id: string;
    bookingId: string;
    customerId: string;
    managerId: string;
    amount: number;
    currency: string;
    paymentStatus: PaymentStatus;
    paymentMethod?: string;
    stripeCheckoutSessionId?: string;
    stripePaymentIntentId?: string;
    createdAt: string;
    updatedAt?: string;
    customer?: { name: string; email?: string } | null;
    manager?: { name: string } | null;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
