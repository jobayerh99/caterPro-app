"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getCustomerDashboard } from "@/lib/api/dashboard";
import type { CustomerDashboardStats } from "@/lib/type/dashboard";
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
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        getCustomerDashboard()
            .then((data) => {
                if (!cancelled) setStats(data);
            })
            .catch((err) => {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load dashboard.");
            });
        return () => {
            cancelled = true;
        };
    }, []);

    if (error) return <ErrorState title="Could not load your dashboard" description={error} />;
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
                                {booking.packageSnapshot.image && (
                                    <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-secondary">
                                        <Image src={booking.packageSnapshot.image} alt="" fill className="object-cover" unoptimized />
                                    </div>
                                )}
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
                                        Details
                                    </Button>
                                </Link>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
