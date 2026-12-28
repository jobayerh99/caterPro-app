"use client";

import { useEffect, useState } from "react";
import { getManagerBookings, updateBookingDecision, updateEventStatus } from "@/lib/api/booking";
import {
    BOOKING_STATUS_LABELS,
    BOOKING_STATUSES,
    NEXT_EVENT_STATUS,
    type Booking,
    type BookingStatus,
} from "@/lib/type/booking";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/status-badge";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/feedback-states";

type PendingAction =
    | { kind: "decision"; booking: Booking; decision: "accept" | "reject" }
    | { kind: "progress"; booking: Booking; nextStatus: BookingStatus };

function formatDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export default function ManagerBookingsPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [statusFilter, setStatusFilter] = useState<BookingStatus | "">("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
    const [isWorking, setIsWorking] = useState(false);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setIsLoading(true);
            setError("");
            try {
                const result = await getManagerBookings(statusFilter || undefined);
                if (!cancelled) setBookings(result.data);
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load bookings.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [statusFilter]);

    async function reload() {
        const result = await getManagerBookings(statusFilter || undefined);
        setBookings(result.data);
    }

    async function handleConfirm() {
        if (!pendingAction) return;
        setIsWorking(true);
        setError("");
        try {
            if (pendingAction.kind === "decision") {
                await updateBookingDecision(pendingAction.booking._id, pendingAction.decision);
                setNotice(
                    pendingAction.decision === "accept"
                        ? "Booking confirmed. You can now start preparation when ready."
                        : "Booking request rejected."
                );
            } else {
                await updateEventStatus(pendingAction.booking._id, pendingAction.nextStatus);
                setNotice(
                    pendingAction.nextStatus === "completed"
                        ? "Event marked completed. The customer payment will be pending until the payment phase."
                        : `Booking moved to ${BOOKING_STATUS_LABELS[pendingAction.nextStatus]}.`
                );
            }
            toast.success(
                pendingAction.kind === "decision"
                    ? pendingAction.decision === "accept"
                        ? "Booking confirmed"
                        : "Booking rejected"
                    : pendingAction.nextStatus === "completed"
                      ? "Event marked completed"
                      : `Moved to ${BOOKING_STATUS_LABELS[pendingAction.nextStatus]}`
            );
            setPendingAction(null);
            await reload();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Action failed. Please try again.";
            setError(message);
            toast.error("Action failed", { description: message });
        } finally {
            setIsWorking(false);
        }
    }

    const selectClassName =
        "flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-52";

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-2xl font-semibold">Booking Requests & Events</h2>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="booking-status-filter" className="text-sm font-medium">
                        Filter by status
                    </label>
                    <select
                        id="booking-status-filter"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as BookingStatus | "")}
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

            {notice && (
                <p role="status" className="rounded-lg bg-secondary px-4 py-3 text-sm font-medium">
                    {notice}
                </p>
            )}
            {error && (
                <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                    {error}
                </p>
            )}

            {isLoading ? (
                <LoadingState label="Loading bookings..." />
            ) : error && bookings.length === 0 ? (
                <ErrorState title="Could not load bookings" description="Please try again." onRetry={() => setStatusFilter((s) => s)} />
            ) : bookings.length === 0 ? (
                <EmptyState
                    title="No bookings yet"
                    description="Booking requests from customers will appear here."
                />
            ) : (
                <div className="flex flex-col gap-3">
                    {bookings.map((booking) => (
                        <Card key={booking._id}>
                            <CardContent className="flex flex-col gap-3 p-5">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <h3 className="font-heading text-lg font-semibold">
                                            {booking.packageSnapshot.name}
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            {booking.customer?.name ?? "Customer"}
                                            {booking.customer?.email ? ` · ${booking.customer.email}` : ""}
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-end gap-1.5">
                                        <BookingStatusBadge status={booking.status} />
                                        <PaymentStatusBadge status={booking.paymentStatus} />
                                    </div>
                                </div>

                                <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
                                    <p><span className="text-muted-foreground">Event:</span> {booking.eventType}</p>
                                    <p><span className="text-muted-foreground">Date:</span> {formatDate(booking.eventDate)}</p>
                                    <p><span className="text-muted-foreground">Location:</span> {booking.eventLocation}</p>
                                    <p><span className="text-muted-foreground">Guests:</span> {booking.guestCount}</p>
                                    <p><span className="text-muted-foreground">Per person:</span> ${booking.pricePerPerson}</p>
                                    <p><span className="text-muted-foreground">Total:</span> <strong>${booking.totalAmount}</strong> {booking.currency}</p>
                                </dl>

                                {expandedId === booking._id && (
                                    <div className="flex flex-col gap-2 border-t border-border pt-3 text-sm">
                                        <p>
                                            <span className="text-muted-foreground">Special instructions:</span>{" "}
                                            {booking.specialInstructions || "None"}
                                        </p>
                                        <p className="text-muted-foreground">Booked menu:</p>
                                        <ul className="list-inside list-disc">
                                            {booking.packageSnapshot.menuItems.map((item, index) => (
                                                <li key={index}>
                                                    {item.name} ({item.foodCategory})
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <div className="flex flex-wrap gap-2 pt-1">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setExpandedId(expandedId === booking._id ? null : booking._id)}
                                    >
                                        {expandedId === booking._id ? "Hide details" : "View details"}
                                    </Button>

                                    {booking.status === "pending" && (
                                        <>
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() => setPendingAction({ kind: "decision", booking, decision: "accept" })}
                                            >
                                                Accept booking
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => setPendingAction({ kind: "decision", booking, decision: "reject" })}
                                            >
                                                Reject booking
                                            </Button>
                                        </>
                                    )}

                                    {NEXT_EVENT_STATUS[booking.status] && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() =>
                                                setPendingAction({
                                                    kind: "progress",
                                                    booking,
                                                    nextStatus: NEXT_EVENT_STATUS[booking.status]!,
                                                })
                                            }
                                        >
                                            Move to {BOOKING_STATUS_LABELS[NEXT_EVENT_STATUS[booking.status]!]}
                                        </Button>
                                    )}

                                    {booking.status === "completed" && (
                                        <p className="text-sm text-muted-foreground">
                                            Event completed — customer payment pending (payment opens in a later phase).
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <ConfirmDialog
                open={pendingAction !== null}
                onOpenChange={(open) => {
                    if (!open) setPendingAction(null);
                }}
                title={
                    pendingAction?.kind === "decision"
                        ? pendingAction.decision === "accept"
                            ? "Accept this booking?"
                            : "Reject this booking?"
                        : "Update event progress?"
                }
                description={
                    pendingAction?.kind === "decision"
                        ? pendingAction.decision === "accept"
                            ? "The customer will be able to track this confirmed event. The booked amount cannot be changed afterwards."
                            : "The customer will see this request as rejected. This action cannot be undone."
                        : `Move "${pendingAction?.booking.packageSnapshot.name}" to ${pendingAction ? BOOKING_STATUS_LABELS[pendingAction.nextStatus] : ""}?`
                }
                confirmLabel={
                    pendingAction?.kind === "decision"
                        ? pendingAction.decision === "accept"
                            ? "Accept booking"
                            : "Reject booking"
                        : "Confirm progress"
                }
                isConfirming={isWorking}
                onConfirm={handleConfirm}
            />
        </div>
    );
}
