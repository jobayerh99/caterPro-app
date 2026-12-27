import type { ReactNode } from "react";
import { requireRole } from "@/lib/core/server";

// Customer section guard (Phase 6 booking details; full dashboard in Phase 7).
export default async function CustomerLayout({ children }: { children: ReactNode }) {
    await requireRole(["customer"], "/dashboard/customer/bookings");
    return <>{children}</>;
}
