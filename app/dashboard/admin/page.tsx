"use client";

import { useEffect, useState } from "react";
import { getAdminDashboard } from "@/lib/api/admin";
import type { AdminDashboardStats } from "@/lib/type/admin";
import { BOOKING_STATUSES, BOOKING_STATUS_LABELS } from "@/lib/type/booking";
import { StatCard, StatGrid } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, HorizontalBars, formatMonth, lastSixMonths } from "@/components/admin/simple-charts";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/feedback-states";

export default function AdminOverviewPage() {
    const [stats, setStats] = useState<AdminDashboardStats | null>(null);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;
        getAdminDashboard()
            .then((data) => {
                if (!cancelled) setStats(data);
            })
            .catch((err) => {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load admin dashboard.");
            });
        return () => {
            cancelled = true;
        };
    }, [attempt]);

    if (error)
        return (
            <ErrorState
                title="Could not load admin dashboard"
                description={error}
                onRetry={() => {
                    setError("");
                    setAttempt((n) => n + 1);
                }}
            />
        );
    if (!stats) return <LoadingState label="Loading platform statistics..." />;

    const months = lastSixMonths();
    const bookingByMonth = new Map(stats.monthlyBookings.map((p) => [p.month, p.count ?? 0]));
    const revenueByMonth = new Map(stats.monthlyRevenue.map((p) => [p.month, p.amount ?? 0]));

    return (
        <div className="flex flex-col gap-6">
            <StatGrid>
                <StatCard label="Registered Customers" value={stats.totalCustomers} />
                <StatCard label="Catering Managers" value={stats.totalManagers} hint={`${stats.totalAdmins} admins`} />
                <StatCard label="Total Packages" value={stats.totalPackages} />
                <StatCard label="Total Bookings" value={stats.totalBookings} hint={`${stats.pendingBookingRequests} pending requests`} />
            </StatGrid>
            <StatGrid>
                <StatCard label="Completed Events" value={stats.completedEvents} />
                <StatCard
                    label="Total Revenue Received"
                    value={`$${stats.totalRevenueReceived.toLocaleString()}`}
                    hint="Paid bookings only"
                />
                <StatCard label="Awaiting Payment" value={stats.completedAwaitingPayment} hint="Completed, not yet paid" />
                <StatCard label="Total Users" value={stats.totalUsers} />
            </StatGrid>

            <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Monthly booking trends</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <BarChart
                            label="Bookings per month (last 6 months)"
                            points={months.map((m) => ({ label: formatMonth(m), value: bookingByMonth.get(m) ?? 0 }))}
                            formatValue={(v) => String(v)}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Monthly revenue (paid only)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <BarChart
                            label="Revenue per month (last 6 months)"
                            points={months.map((m) => ({ label: formatMonth(m), value: revenueByMonth.get(m) ?? 0 }))}
                            formatValue={(v) => `$${v.toLocaleString()}`}
                        />
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Booking status distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <HorizontalBars
                            label="Bookings by status"
                            rows={BOOKING_STATUSES.map((status) => ({
                                label: BOOKING_STATUS_LABELS[status],
                                value: stats.bookingStatusDistribution[status] ?? 0,
                            }))}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Popular categories</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {stats.popularCategories.length === 0 ? (
                            <EmptyState title="No packages yet" description="Category popularity will appear once managers publish packages." />
                        ) : (
                            <HorizontalBars
                                label="Packages by category"
                                rows={stats.popularCategories.map((c) => ({ label: c.name, value: c.packageCount }))}
                            />
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
