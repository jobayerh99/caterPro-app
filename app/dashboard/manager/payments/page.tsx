"use client";

import { useEffect, useState } from "react";
import { getManagerBookings } from "@/lib/api/booking";
import { getManagerDashboard } from "@/lib/api/dashboard";
import type { Booking } from "@/lib/type/booking";
import type { ManagerDashboardStats } from "@/lib/type/dashboard";
import { StatCard, StatGrid } from "@/components/dashboard/stat-card";
import { PaymentStatusBadge } from "@/components/bookings/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/feedback-states";

function formatDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

/**
 * Payment overview from booking paymentStatus (Phase 9 adds real Stripe
 * transactions). Nothing here invents transactions or marks anything paid.
 */
export default function ManagerPaymentsPage() {
    const [stats, setStats] = useState<ManagerDashboardStats | null>(null);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const [dashboard, completed] = await Promise.all([
                    getManagerDashboard(),
                    getManagerBookings("completed", 1, 50),
                ]);
                if (cancelled) return;
                setStats(dashboard);
                setBookings(completed.data);
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load payments overview.");
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    if (error && !stats) return <ErrorState title="Could not load payments overview" description={error} />;
    if (!stats) return <LoadingState label="Loading payments overview..." />;

    const awaiting = bookings.filter((b) => b.paymentStatus !== "paid");
    const paid = bookings.filter((b) => b.paymentStatus === "paid");

    return (
        <div className="flex flex-col gap-6">
            <h2 className="font-heading text-2xl font-semibold">Payments Overview</h2>

            <StatGrid>
                <StatCard label="Total Revenue Received" value={`$${stats.totalRevenueReceived.toLocaleString()}`} />
                <StatCard label="Paid Bookings" value={stats.paidBookings} hint="Verified paid only" />
                <StatCard label="Awaiting Payment" value={stats.completedAwaitingPayment} hint="Completed events not yet paid" />
                <StatCard label="Pending Amount" value={`$${stats.pendingPaymentAmount.toLocaleString()}`} hint="Owed on completed events" />
            </StatGrid>

            <Card>
                <CardHeader>
                    <CardTitle>Completed bookings awaiting payment</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    {awaiting.length === 0 ? (
                        <EmptyState
                            title="Nothing awaiting payment"
                            description="Completed events that are still unpaid will be listed here."
                        />
                    ) : (
                        awaiting.map((booking) => (
                            <div key={booking._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4">
                                <div>
                                    <p className="font-semibold">{booking.packageSnapshot.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {booking.customer?.name ?? "Customer"} · {formatDate(booking.eventDate)} ·{" "}
                                        {booking.guestCount} guests
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-heading text-lg font-semibold">${booking.totalAmount}</span>
                                    <PaymentStatusBadge status={booking.paymentStatus} />
                                </div>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Paid bookings</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    {paid.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No paid bookings yet. Verified payment records will appear here in the payment phase.
                        </p>
                    ) : (
                        paid.map((booking) => (
                            <div key={booking._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4">
                                <div>
                                    <p className="font-semibold">{booking.packageSnapshot.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {booking.customer?.name ?? "Customer"} · {formatDate(booking.eventDate)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-heading text-lg font-semibold">${booking.totalAmount}</span>
                                    <PaymentStatusBadge status={booking.paymentStatus} />
                                </div>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
