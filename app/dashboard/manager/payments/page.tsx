"use client";

import { useEffect, useState } from "react";
import { getManagerBookings } from "@/lib/api/booking";
import { getManagerDashboard } from "@/lib/api/dashboard";
import { getManagerPayments } from "@/lib/api/payment";
import type { Booking } from "@/lib/type/booking";
import type { ManagerDashboardStats } from "@/lib/type/dashboard";
import type { PaymentRecord } from "@/lib/type/payment";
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

export default function ManagerPaymentsPage() {
    const [stats, setStats] = useState<ManagerDashboardStats | null>(null);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [payments, setPayments] = useState<PaymentRecord[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const [dashboard, completed, paymentRes] = await Promise.all([
                    getManagerDashboard(),
                    getManagerBookings("completed", 1, 50),
                    getManagerPayments({ limit: 50 }),
                ]);
                if (cancelled) return;
                setStats(dashboard);
                setBookings(completed.data);
                setPayments(paymentRes.data);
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
    const paidTransactions = payments.filter((p) => p.paymentStatus === "paid");
    const otherAttempts = payments.filter((p) => p.paymentStatus !== "paid");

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
                                    <span className="font-heading text-lg font-semibold">
                                        ${booking.totalAmount.toLocaleString()} {booking.currency}
                                    </span>
                                    <PaymentStatusBadge status={booking.paymentStatus} />
                                </div>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Verified paid transactions</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    {paidTransactions.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No verified paid transactions yet. Records appear here automatically once customers complete Stripe checkout.
                        </p>
                    ) : (
                        paidTransactions.map((tx) => (
                            <div key={tx._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4 text-sm">
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold">
                                        {tx.booking?.packageName ?? "Catering Booking"}
                                    </p>
                                    <p className="text-muted-foreground">
                                        Customer: {tx.customer?.name ?? "Customer"}
                                        {tx.customer?.email ? ` (${tx.customer.email})` : ""} ·{" "}
                                        {tx.booking?.eventDate ? formatDate(tx.booking.eventDate) : formatDate(tx.paidAt || tx.createdAt)}
                                    </p>
                                    <p className="font-mono text-xs text-muted-foreground">
                                        TX: {tx._id} · Booking: {tx.bookingId} · {tx.paymentMethod || "card"}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-heading text-lg font-semibold">
                                        ${tx.amount.toLocaleString()} {tx.currency}
                                    </span>
                                    <PaymentStatusBadge status={tx.paymentStatus} />
                                </div>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            {otherAttempts.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Pending or failed payment attempts</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                        {otherAttempts.map((tx) => (
                            <div key={tx._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4 text-sm">
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold">{tx.booking?.packageName ?? "Catering Booking"}</p>
                                    <p className="text-muted-foreground">
                                        Customer: {tx.customer?.name ?? "Customer"} · {formatDate(tx.createdAt)}
                                    </p>
                                    <p className="font-mono text-xs text-muted-foreground">
                                        TX: {tx._id} · Booking: {tx.bookingId}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-heading text-base font-semibold">
                                        ${tx.amount.toLocaleString()} {tx.currency}
                                    </span>
                                    <PaymentStatusBadge status={tx.paymentStatus} />
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
