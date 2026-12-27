import type { ReactNode } from "react";
import { requireRole } from "@/lib/core/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { LogoutButton } from "@/components/auth/logout-button";

// Customer section: server guard + shared shell navigation (Phase 7).
export default async function CustomerLayout({ children }: { children: ReactNode }) {
    await requireRole(["customer"], "/dashboard/customer");

    return (
        <DashboardShell
            title="Customer Dashboard"
            description="Track your bookings and events."
            navItems={[
                { label: "Overview", href: "/dashboard/customer" },
                { label: "Explore Packages", href: "/packages" },
                { label: "My Bookings", href: "/dashboard/customer/bookings" },
                { label: "Profile", href: "/dashboard/customer/profile" },
            ]}
            headerAction={<LogoutButton />}
        >
            {children}
        </DashboardShell>
    );
}
