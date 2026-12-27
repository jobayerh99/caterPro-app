import type { ReactNode } from "react";
import { requireRole } from "@/lib/core/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { LogoutButton } from "@/components/auth/logout-button";

// Server-side manager guard for the whole manager section (Phase 4 adds
// package management here; full dashboard features arrive in Phase 7).
export default async function ManagerLayout({ children }: { children: ReactNode }) {
    await requireRole(["manager"], "/dashboard/manager");

    return (
        <DashboardShell
            title="Manager Dashboard"
            description="Manage your catering packages and events."
            navItems={[
                { label: "Overview", href: "/dashboard/manager" },
                { label: "My Packages", href: "/dashboard/manager/packages" },
                { label: "Booking Requests", href: "/dashboard/manager/bookings" },
                { label: "Events", href: "/dashboard/manager/events" },
                { label: "Payments", href: "/dashboard/manager/payments" },
                { label: "Business Profile", href: "/dashboard/manager/profile" },
            ]}
            headerAction={<LogoutButton />}
        >
            {children}
        </DashboardShell>
    );
}
