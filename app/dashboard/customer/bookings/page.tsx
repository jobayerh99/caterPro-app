"use client";

import { useEffect, useState } from "react";
import { PackageImage } from "@/components/packages/package-image";
import Link from "next/link";
import { getMyBookings } from "@/lib/api/booking";
import { BOOKING_STATUSES, BOOKING_STATUS_LABELS, type Booking, type BookingStatus } from "@/lib/type/booking";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/feedback-states";

const PAGE_SIZE = 10;

function formatDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export default function MyBookingsPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [statusFilter, setStatusFilter] = useState<BookingStatus | "">("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setIsLoading(true);
            setError("");
            try {
                const result = await getMyBookings(statusFilter || undefined, page, PAGE_SIZE);
                if (cancelled) return;
                setBookings(result.data);
                setTotal(result.pagination.total);
                setTotalPages(result.pagination.totalPages);
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load bookings.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [statusFilter, page]);

    const selectClassName =
        "flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-52";

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 className="font-heading text-2xl font-semibold">My Bookings</h2>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="my-status-filter" className="text-sm font-medium">
                        Filter by status
                    </label>
                    <select
                        id="my-status-filter"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value as BookingStatus | "");
                            setPage(1);
                        }}
                        className={selectClassName}
                    >
                        <option value="">All statuses</option>
                        {BOOKING_STATUSES.map((status) => (
                            <option key={status} value={status}>
                                {BOOKING_STATUS_LABELS[status]}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <p className="text-sm text-muted-foreground" role="status">
                {isLoading ? "Loading bookings..." : `${total} booking${total === 1 ? "" : "s"} found`}
            </p>

            {error ? (
                <ErrorState title="Could not load bookings" description={error} />
            ) : isLoading ? (
                <LoadingState label="Loading bookings..." />
            ) : bookings.length === 0 ? (
                <EmptyState
                    title="No bookings found"
                    description={
                        statusFilter
                            ? "No bookings match this status yet."
                            : "You have not booked any catering packages yet."
                    }
                    action={
                        <Link href="/packages">
                            <Button>Explore Catering Services</Button>
                        </Link>
                    }
                />
            ) : (
                <>
                    <div className="flex flex-col gap-3">
                        {bookings.map((booking) => (
                            <Card key={booking._id}>
                                <CardContent className="flex flex-wrap items-center gap-4 p-4">
                                    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-secondary">
                                        <PackageImage
                                            src={booking.packageSnapshot.image}
                                            alt=""
                                            categoryName={booking.packageSnapshot.categoryName}
                                            sizes="96px"
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-heading text-lg font-semibold">
                                            {booking.packageSnapshot.name}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {formatDate(booking.eventDate)} · {booking.eventLocation} ·{" "}
                                            {booking.guestCount} guests · ${booking.totalAmount}
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-end gap-1.5">
                                        <BookingStatusBadge status={booking.status} />
                                        <PaymentStatusBadge status={booking.paymentStatus} />
                                    </div>
                                    <Link href={`/dashboard/customer/bookings/${booking._id}`}>
                                        <Button variant="outline" size="sm">
                                            View Details
                                        </Button>
                                    </Link>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                    {totalPages > 1 && (
                        <div className="flex justify-center gap-2">
                            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                                Previous
                            </Button>
                            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                                Next
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
