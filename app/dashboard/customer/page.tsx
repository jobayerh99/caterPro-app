"use client";

import { useEffect, useState } from "react";
import { PackageImage } from "@/components/packages/package-image";
import Link from "next/link";
import { getCustomerDashboard } from "@/lib/api/dashboard";
import { getMyPayments } from "@/lib/api/payment";
import type { CustomerDashboardStats } from "@/lib/type/dashboard";
import type { PaymentRecord } from "@/lib/type/payment";
import { StatCard, StatGrid } from "@/components/dashboard/stat-card";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/feedback-states";

function formatDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export default function CustomerOverviewPage() {
    const [stats, setStats] = useState<CustomerDashboardStats | null>(null);
    const [payments, setPayments] = useState<PaymentRecord[]>([]);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;
        Promise.all([
            getCustomerDashboard(),
            getMyPayments({ limit: 10 }).catch(() => ({ data: [] as PaymentRecord[] })),
        ])
            .then(([dashboard, paymentRes]) => {
                if (cancelled) return;
                setStats(dashboard);
                setPayments(paymentRes.data);
            })
            .catch((err) => {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load dashboard.");
            });
        return () => {
            cancelled = true;
        };
    }, [attempt]);

    if (error)
        return (
            <ErrorState
                title="Could not load your dashboard"
                description={error}
                onRetry={() => {
                    setError("");
                    setAttempt((n) => n + 1);
                }}
            />
        );
    if (!stats) return <LoadingState label="Loading your dashboard..." />;

    return (
        <div className="flex flex-col gap-6">
            <StatGrid>
                <StatCard label="Total Bookings" value={stats.totalBookings} />
                <StatCard label="Pending Requests" value={stats.pendingRequests} />
                <StatCard label="Confirmed / Upcoming" value={stats.upcomingBookings} hint={`${stats.confirmedBookings} awaiting preparation`} />
                <StatCard label="Completed Events" value={stats.completedEvents} hint={`$${stats.totalAmountPaid.toLocaleString()} paid in total`} />
            </StatGrid>

            <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <CardTitle>Recent bookings</CardTitle>
                    <Link href="/packages">
                        <Button variant="outline" size="sm">
                            Explore Packages
                        </Button>
                    </Link>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    {stats.recentBookings.length === 0 ? (
                        <EmptyState
                            title="No bookings yet"
                            description="When you book a catering package, it will appear here."
                            action={
                                <Link href="/packages">
                                    <Button>Explore Catering Services</Button>
                                </Link>
                            }
                        />
                    ) : (
                        stats.recentBookings.map((booking) => (
                            <div
                                key={booking._id}
                                className="flex flex-wrap items-center gap-4 rounded-xl border border-border p-3"
                            >
                                <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-secondary">
                                    <PackageImage
                                        src={booking.packageSnapshot.image}
                                        alt=""
                                        categoryName={booking.packageSnapshot.categoryName}
                                        sizes="80px"
                                    />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold">{booking.packageSnapshot.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {formatDate(booking.eventDate)} · {booking.guestCount} guests · ${booking.totalAmount}
                                    </p>
                                </div>
                                <div className="flex flex-col items-end gap-1.5">
                                    <BookingStatusBadge status={booking.status} />
                                    <PaymentStatusBadge status={booking.paymentStatus} />
                                </div>
                                <Link href={`/dashboard/customer/bookings/${booking._id}`}>
                                    <Button variant="outline" size="sm">
                                        {booking.status === "completed" && booking.paymentStatus !== "paid"
                                            ? "View & Pay"
                                            : "Details"}
                                    </Button>
                                </Link>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Payment history</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    {payments.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No payment transactions recorded yet. Completed events can be paid from booking details.
                        </p>
                    ) : (
                        payments.map((payment) => (
                            <div
                                key={payment._id}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4 text-sm"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold">
                                        {payment.booking?.packageName ?? "Catering Payment"}
                                    </p>
                                    <p className="font-mono text-xs text-muted-foreground">
                                        TX: {payment._id}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {payment.paymentMethod || "card"} ·{" "}
                                        {formatDate(payment.paidAt || payment.createdAt)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-heading text-base font-semibold">
                                        ${payment.amount.toLocaleString()} {payment.currency}
                                    </span>
                                    <PaymentStatusBadge status={payment.paymentStatus} />
                                    <Link href={`/dashboard/customer/bookings/${payment.bookingId}`}>
                                        <Button variant="outline" size="sm">
                                            Booking
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
