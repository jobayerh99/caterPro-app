"use client";

import { useEffect, useState } from "react";
import { getManagerBookings, updateEventStatus } from "@/lib/api/booking";
import {
    BOOKING_STATUS_LABELS,
    NEXT_EVENT_STATUS,
    type Booking,
    type BookingStatus,
} from "@/lib/type/booking";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/status-badge";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/feedback-states";

const EVENT_GROUPS: BookingStatus[] = ["confirmed", "preparation", "in_progress", "completed"];

function formatDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export default function ManagerEventsPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [pending, setPending] = useState<Booking | null>(null);
    const [isWorking, setIsWorking] = useState(false);

    async function load() {
        setIsLoading(true);
        setError("");
        try {
            const result = await getManagerBookings(undefined, 1, 50);
            setBookings(result.data.filter((b) => EVENT_GROUPS.includes(b.status)));
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load events.");
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const result = await getManagerBookings(undefined, 1, 50);
                if (!cancelled) setBookings(result.data.filter((b) => EVENT_GROUPS.includes(b.status)));
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load events.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    async function handleAdvance() {
        if (!pending) return;
        const next = NEXT_EVENT_STATUS[pending.status];
        if (!next) return;
        setIsWorking(true);
        setError("");
        try {
            await updateEventStatus(pending._id, next);
            setNotice(
                next === "completed"
                    ? "Event marked completed. Customer payment is now pending."
                    : `Moved to ${BOOKING_STATUS_LABELS[next]}.`
            );
            toast.success(
                next === "completed" ? "Event marked completed" : `Moved to ${BOOKING_STATUS_LABELS[next]}`
            );
            setPending(null);
            await load();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to update event status.";
            setError(message);
            toast.error("Could not update event", { description: message });
        } finally {
            setIsWorking(false);
        }
    }

    if (isLoading) return <LoadingState label="Loading events..." />;
    if (error && bookings.length === 0) return <ErrorState title="Could not load events" description={error} />;

    return (
        <div className="flex flex-col gap-6">
            <h2 className="font-heading text-2xl font-semibold">Events</h2>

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

            {EVENT_GROUPS.map((status) => {
                const group = bookings.filter((b) => b.status === status);
                return (
                    <section key={status} aria-label={BOOKING_STATUS_LABELS[status]} className="flex flex-col gap-3">
                        <h3 className="font-heading text-lg font-semibold">
                            {BOOKING_STATUS_LABELS[status]}{" "}
                            <span className="text-sm font-normal text-muted-foreground">({group.length})</span>
                        </h3>
                        {group.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No events in this stage.</p>
                        ) : (
                            group.map((booking) => (
                                <Card key={booking._id}>
                                    <CardHeader className="flex-row items-start justify-between gap-2 pb-2">
                                        <div>
                                            <CardTitle className="text-base">{booking.packageSnapshot.name}</CardTitle>
                                            <p className="text-sm text-muted-foreground">
                                                {booking.customer?.name ?? "Customer"} · {formatDate(booking.eventDate)}
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-end gap-1.5">
                                            <BookingStatusBadge status={booking.status} />
                                            <PaymentStatusBadge status={booking.paymentStatus} />
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex flex-wrap items-center justify-between gap-3">
                                        <p className="text-sm text-muted-foreground">
                                            {booking.eventLocation} · {booking.guestCount} guests · ${booking.totalAmount}
                                        </p>
                                        {NEXT_EVENT_STATUS[booking.status] && (
                                            <Button size="sm" onClick={() => setPending(booking)}>
                                                Move to {BOOKING_STATUS_LABELS[NEXT_EVENT_STATUS[booking.status]!]}
                                            </Button>
                                        )}
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </section>
                );
            })}

            {bookings.length === 0 && (
                <EmptyState
                    title="No confirmed events yet"
                    description="Events you accept from booking requests will be organized here by stage."
                />
            )}

            <ConfirmDialog
                open={pending !== null}
                onOpenChange={(open) => {
                    if (!open) setPending(null);
                }}
                title="Update event progress?"
                description={
                    pending
                        ? `Move "${pending.packageSnapshot.name}" from ${BOOKING_STATUS_LABELS[pending.status]} to ${
                              NEXT_EVENT_STATUS[pending.status]
                                  ? BOOKING_STATUS_LABELS[NEXT_EVENT_STATUS[pending.status]!]
                                  : ""
                          }?`
                        : ""
                }
                confirmLabel="Confirm progress"
                isConfirming={isWorking}
                onConfirm={handleAdvance}
            />
        </div>
    );
}
