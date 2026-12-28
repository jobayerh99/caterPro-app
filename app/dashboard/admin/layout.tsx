import type { ReactNode } from "react";
import { requireRole } from "@/lib/core/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { LogoutButton } from "@/components/auth/logout-button";

// Admin section: server guard + shared shell navigation (Phase 8).
export default async function AdminLayout({ children }: { children: ReactNode }) {
    await requireRole(["admin"], "/dashboard/admin");

    return (
        <DashboardShell
            title="Admin Dashboard"
            description="Manage the CaterPro platform."
            navItems={[
                { label: "Overview", href: "/dashboard/admin" },
                { label: "Managers", href: "/dashboard/admin/managers" },
                { label: "Customers", href: "/dashboard/admin/customers" },
                { label: "Packages", href: "/dashboard/admin/packages" },
                { label: "Categories", href: "/dashboard/admin/categories" },
                { label: "Bookings", href: "/dashboard/admin/bookings" },
                { label: "Transactions", href: "/dashboard/admin/transactions" },
                { label: "Profile", href: "/dashboard/admin/profile" },
            ]}
            headerAction={<LogoutButton />}
        >
            {children}
        </DashboardShell>
    );
}
