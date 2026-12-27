export type UserRole = "customer" | "manager" | "admin";

/** Role-specific dashboard path (existing placeholder routes until Phase 7/8). */
export function dashboardForRole(role: string | null | undefined): string {
    switch (role) {
        case "manager":
            return "/dashboard/manager-dashboard";
        case "admin":
            return "/dashboard/admin-dashboard";
        default:
            return "/dashboard/customer-dashboard";
    }
}

/** Only accept same-site absolute callback paths (prevent open redirects). */
export function safeCallbackURL(value: string | null | undefined): string | null {
    if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
    return value;
}
