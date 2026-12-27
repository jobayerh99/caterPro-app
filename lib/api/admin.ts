import { apiRequest } from "@/lib/api/client";
import type {
    AdminBooking,
    AdminBookingsParams,
    AdminDashboardStats,
    AdminPackage,
    AdminUserListParams,
    PaginatedResponse,
    Transaction,
} from "@/lib/type/admin";
import type { PackagePayload } from "@/lib/type/package";
import type { UserProfile, UserRole } from "@/lib/type/user";
import type { ApiSuccessResponse } from "@/lib/type/package";

function withParams(base: string, params: Record<string, string | number | undefined>) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== "") search.set(key, String(value));
    }
    const suffix = search.toString();
    return suffix ? `${base}?${suffix}` : base;
}

export const getAdminDashboard = () =>
    apiRequest<AdminDashboardStats>("/dashboard/admin");

export const getAdminUsers = (params: AdminUserListParams = {}) =>
    apiRequest<PaginatedResponse<UserProfile>>(
        withParams("/users", { ...params, page: params.page ?? 1, limit: params.limit ?? 20 })
    );

export const updateUserRole = (id: string, role: UserRole) =>
    apiRequest<ApiSuccessResponse>(`/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
    });

export const updateUserStatus = (id: string, isActive: boolean) =>
    apiRequest<ApiSuccessResponse>(`/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
    });

export const getAdminPackages = (params: {
    search?: string;
    category?: string;
    manager?: string;
    availability?: "available" | "unavailable";
    page?: number;
    limit?: number;
} = {}) =>
    apiRequest<PaginatedResponse<AdminPackage>>(
        withParams("/packages/admin", { ...params, page: params.page ?? 1, limit: params.limit ?? 20 })
    );

export const getAdminPackageById = (id: string) =>
    apiRequest<AdminPackage>(`/packages/admin/${id}`);

export const updateAdminPackage = (id: string, payload: PackagePayload) =>
    apiRequest<ApiSuccessResponse>(`/packages/admin/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
    });

export const updateAdminPackageAvailability = (id: string, isAvailable: boolean) =>
    apiRequest<ApiSuccessResponse>(`/packages/admin/${id}/availability`, {
        method: "PATCH",
        body: JSON.stringify({ isAvailable }),
    });

export const deleteAdminPackage = (id: string) =>
    apiRequest<ApiSuccessResponse>(`/packages/admin/${id}`, { method: "DELETE" });

export const getAdminBookings = (params: AdminBookingsParams = {}) =>
    apiRequest<PaginatedResponse<AdminBooking>>(
        withParams("/bookings/admin", { ...params, page: params.page ?? 1, limit: params.limit ?? 20 })
    );

export const getTransactions = (params: {
    paymentStatus?: string;
    search?: string;
    page?: number;
    limit?: number;
} = {}) =>
    apiRequest<PaginatedResponse<Transaction>>(
        withParams("/transactions", { ...params, page: params.page ?? 1, limit: params.limit ?? 20 })
    );

export const getTransactionById = (id: string) =>
    apiRequest<Transaction>(`/transactions/${id}`);
