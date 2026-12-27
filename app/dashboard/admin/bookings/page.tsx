"use client";

import Image from "next/image";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getAdminBookings, getAdminUsers } from "@/lib/api/admin";
import type { AdminBooking } from "@/lib/type/admin";
import {
    BOOKING_STATUSES,
    BOOKING_STATUS_LABELS,
    type BookingStatus,
    type PaymentStatus,
} from "@/lib/type/booking";
import type { UserProfile } from "@/lib/type/user";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/feedback-states";

const PAGE_SIZE = 15;
const PAYMENT_STATUSES: PaymentStatus[] = ["pending", "paid", "failed", "refunded"];

const selectClassName =
    "flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

function AdminBookingsContent() {
    const searchParams = useSearchParams();
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [manager, setManager] = useState(() => searchParams.get("manager") ?? "");
    const [customer, setCustomer] = useState(() => searchParams.get("customer") ?? "");
    const [status, setStatus] = useState<"" | BookingStatus>("");
    const [paymentStatus, setPaymentStatus] = useState<"" | PaymentStatus>("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [page, setPage] = useState(1);

    const [bookings, setBookings] = useState<AdminBooking[]>([]);
    const [managers, setManagers] = useState<UserProfile[]>([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [expandedId, setExpandedId] = useState<string | null>(null);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search.trim()), 400);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        let cancelled = false;
        getAdminUsers({ role: "manager", limit: 50 })
            .then((res) => {
                if (!cancelled) setManagers(res.data);
            })
            .catch(() => {
                if (!cancelled) setManagers([]);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    async function load() {
        setIsLoading(true);
        setError("");
        try {
            const res = await getAdminBookings({
                search: customer ? undefined : debouncedSearch || undefined,
                manager: manager || undefined,
                customer: customer || undefined,
                status: status || undefined,
                paymentStatus: paymentStatus || undefined,
                dateFrom: dateFrom || undefined,
                dateTo: dateTo || undefined,
                page,
                limit: PAGE_SIZE,
            });
            setBookings(res.data);
            setTotal(res.pagination.total);
            setTotalPages(res.pagination.totalPages);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load bookings.");
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setIsLoading(true);
            setError("");
            try {
                const res = await getAdminBookings({
                    search: customer ? undefined : debouncedSearch || undefined,
                    manager: manager || undefined,
                    customer: customer || undefined,
                    status: status || undefined,
                    paymentStatus: paymentStatus || undefined,
                    dateFrom: dateFrom || undefined,
                    dateTo: dateTo || undefined,
                    page,
                    limit: PAGE_SIZE,
                });
                if (cancelled) return;
                setBookings(res.data);
                setTotal(res.pagination.total);
                setTotalPages(res.pagination.totalPages);
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load bookings.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [debouncedSearch, manager, customer, status, paymentStatus, dateFrom, dateTo, page]);

    const hasFilters = Boolean(search || manager || customer || status || paymentStatus || dateFrom || dateTo);

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="font-heading text-2xl font-semibold">Platform Bookings</h2>
                    <p className="text-sm text-muted-foreground">
                        Read-only monitoring across all events, snapshots, and payment states.
                    </p>
                </div>
                {hasFilters && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setSearch("");
                            setDebouncedSearch("");
                            setManager("");
                            setCustomer("");
                            setStatus("");
                            setPaymentStatus("");
                            setDateFrom("");
                            setDateTo("");
                            setPage(1);
                        }}
                    >
                        Clear filters
                    </Button>
                )}
            </div>

            {customer && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary px-4 py-2.5 text-sm">
                    <span>Filtering by customer account ID: {customer}</span>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setCustomer("")}>
                        Clear customer filter
                    </Button>
                </div>
            )}

            <Card>
                <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-bk-search" className="text-sm font-medium">
                            Search customer name
                        </label>
                        <Input
                            id="admin-bk-search"
                            type="search"
                            disabled={Boolean(customer)}
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder={customer ? "Cleared customer filter to search" : "Customer name..."}
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-bk-manager" className="text-sm font-medium">
                            Catering Manager
                        </label>
                        <select
                            id="admin-bk-manager"
                            value={manager}
                            onChange={(e) => {
                                setManager(e.target.value);
                                setPage(1);
                            }}
                            className={selectClassName}
                        >
                            <option value="">All managers</option>
                            {managers.map((mgr) => (
                                <option key={mgr._id} value={mgr._id}>
                                    {mgr.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-bk-status" className="text-sm font-medium">
                            Booking status
                        </label>
                        <select
                            id="admin-bk-status"
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value as "" | BookingStatus);
                                setPage(1);
                            }}
                            className={selectClassName}
                        >
                            <option value="">All booking statuses</option>
                            {BOOKING_STATUSES.map((value) => (
                                <option key={value} value={value}>
                                    {BOOKING_STATUS_LABELS[value]}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-bk-payment" className="text-sm font-medium">
                            Payment status
                        </label>
                        <select
                            id="admin-bk-payment"
                            value={paymentStatus}
                            onChange={(e) => {
                                setPaymentStatus(e.target.value as "" | PaymentStatus);
                                setPage(1);
                            }}
                            className={selectClassName}
                        >
                            <option value="">All payment statuses</option>
                            {PAYMENT_STATUSES.map((value) => (
                                <option key={value} value={value}>
                                    {value.charAt(0).toUpperCase() + value.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-bk-from" className="text-sm font-medium">
                            Event date from
                        </label>
                        <Input
                            id="admin-bk-from"
                            type="date"
                            value={dateFrom}
                            onChange={(e) => {
                                setDateFrom(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-bk-to" className="text-sm font-medium">
                            Event date to
                        </label>
                        <Input
                            id="admin-bk-to"
                            type="date"
                            value={dateTo}
                            onChange={(e) => {
                                setDateTo(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>
                </CardContent>
            </Card>

            {error && <ErrorState title="Could not load bookings" description={error} onRetry={load} />}

            <p className="text-sm text-muted-foreground" role="status">
                {isLoading ? "Loading..." : `${total} booking${total === 1 ? "" : "s"} found`}
            </p>

            {isLoading ? (
                <LoadingState label="Loading bookings..." />
            ) : bookings.length === 0 ? (
                <EmptyState
                    title={hasFilters ? "No bookings match your filters" : "No bookings yet"}
                    description={
                        hasFilters ? "Try adjusting or clearing your filters." : "Bookings submitted by customers will appear here."
                    }
                />
            ) : (
                <>
                    <div className="flex flex-col gap-3">
                        {bookings.map((booking) => {
                            const isExpanded = expandedId === booking._id;
                            return (
                                <Card key={booking._id}>
                                    <CardContent className="flex flex-col gap-3 p-4">
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                            <div>
                                                <p className="font-heading text-lg font-semibold">
                                                    {booking.packageSnapshot.name}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {booking.eventType} · {new Date(booking.eventDate).toLocaleDateString()} ·{" "}
                                                    {booking.guestCount} guests
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Customer: {booking.customer?.name ?? "Unknown"}
                                                    {booking.customer?.email ? ` (${booking.customer.email})` : ""} · Manager:{" "}
                                                    {booking.manager?.name ?? "Unknown"}
                                                </p>
                                            </div>
                                            <div className="flex flex-col items-end gap-1.5">
                                                <p className="font-heading text-lg font-semibold">
                                                    ${booking.totalAmount.toLocaleString()} {booking.currency}
                                                </p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    <BookingStatusBadge status={booking.status} />
                                                    <PaymentStatusBadge status={booking.paymentStatus} />
                                                </div>
                                            </div>
                                        </div>

                                        {isExpanded && (
                                            <div className="flex flex-col gap-3 border-t border-border pt-3 text-sm">
                                                <dl className="grid gap-1 sm:grid-cols-2">
                                                    <p><span className="text-muted-foreground">Booking ID:</span> {booking._id}</p>
                                                    <p><span className="text-muted-foreground">Location:</span> {booking.eventLocation}</p>
                                                    <p><span className="text-muted-foreground">Booked rate:</span> ${booking.pricePerPerson} / person</p>
                                                    <p><span className="text-muted-foreground">Category snapshot:</span> {booking.packageSnapshot.categoryName}</p>
                                                    <p><span className="text-muted-foreground">Submitted:</span> {new Date(booking.createdAt).toLocaleString()}</p>
                                                </dl>

                                                {booking.specialInstructions && (
                                                    <p>
                                                        <span className="font-medium">Special instructions:</span>{" "}
                                                        <span className="text-muted-foreground">{booking.specialInstructions}</span>
                                                    </p>
                                                )}

                                                <div>
                                                    <p className="mb-2 font-semibold">Package snapshot menu items</p>
                                                    <div className="grid gap-2 sm:grid-cols-2">
                                                        {booking.packageSnapshot.menuItems.map((item, idx) => (
                                                            <div
                                                                key={`${item.name}-${idx}`}
                                                                className="flex gap-3 rounded-xl border border-border bg-secondary/30 p-3"
                                                            >
                                                                {item.image && (
                                                                    <Image
                                                                        src={item.image}
                                                                        alt={item.name}
                                                                        width={48}
                                                                        height={48}
                                                                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                                                                        unoptimized
                                                                    />
                                                                )}
                                                                <div className="min-w-0">
                                                                    <p className="font-medium">{item.name}</p>
                                                                    <p className="text-xs text-primary">{item.foodCategory}</p>
                                                                    <p className="text-xs text-muted-foreground">{item.description}</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <div>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setExpandedId(isExpanded ? null : booking._id)}
                                            >
                                                {isExpanded ? "Hide snapshot & details" : "View snapshot & details"}
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>

                    {totalPages > 1 && (
                        <div className="flex justify-center gap-2">
                            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                                Previous
                            </Button>
                            <span className="self-center text-sm text-muted-foreground">
                                Page {page} of {totalPages}
                            </span>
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

export default function AdminBookingsPage() {
    return (
        <Suspense fallback={<LoadingState label="Loading bookings..." />}>
            <AdminBookingsContent />
        </Suspense>
    );
}
