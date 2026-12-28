"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getManagerDashboard } from "@/lib/api/dashboard";
import type { ManagerDashboardStats } from "@/lib/type/dashboard";
import { StatCard, StatGrid } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState } from "@/components/states/feedback-states";

export default function ManagerOverviewPage() {
    const [stats, setStats] = useState<ManagerDashboardStats | null>(null);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;
        getManagerDashboard()
            .then((data) => {
                if (!cancelled) setStats(data);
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
                <StatCard label="Total Packages" value={stats.totalPackages} />
                <StatCard label="Booking Requests" value={stats.totalBookingRequests} hint={`${stats.confirmedBookings} confirmed`} />
                <StatCard label="Completed Events" value={stats.completedEvents} hint={`${stats.completedAwaitingPayment} awaiting payment`} />
                <StatCard
                    label="Total Revenue Received"
                    value={`$${stats.totalRevenueReceived.toLocaleString()}`}
                    hint={`${stats.paidBookings} paid booking${stats.paidBookings === 1 ? "" : "s"}`}
                />
            </StatGrid>

            <div className="flex flex-wrap gap-2">
                <Link href="/dashboard/manager/packages">
                    <Button variant="outline">Manage Packages</Button>
                </Link>
                <Link href="/dashboard/manager/bookings">
                    <Button variant="outline">Review Booking Requests</Button>
                </Link>
                <Link href="/dashboard/manager/events">
                    <Button variant="outline">Manage Events</Button>
                </Link>
                <Link href="/dashboard/manager/payments">
                    <Button>View Payments Overview</Button>
                </Link>
            </div>
        </div>
    );
}
