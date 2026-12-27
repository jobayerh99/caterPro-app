import { apiRequest } from "@/lib/api/client";
import type { CustomerDashboardStats, ManagerDashboardStats } from "@/lib/type/dashboard";

export const getCustomerDashboard = () =>
    apiRequest<CustomerDashboardStats>("/dashboard/customer");

export const getManagerDashboard = () =>
    apiRequest<ManagerDashboardStats>("/dashboard/manager");
