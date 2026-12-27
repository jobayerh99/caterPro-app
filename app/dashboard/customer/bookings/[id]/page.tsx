"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { cancelBooking, getBookingById } from "@/lib/api/booking";
import type { Booking } from "@/lib/type/booking";
import { BOOKING_STATUS_LABELS } from "@/lib/type/booking";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/status-badge";
import { ErrorState, LoadingState } from "@/components/states/feedback-states";

function formatDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export default function CustomerBookingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [booking, setBooking] = useState<Booking | null>(null);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [isCancelOpen, setIsCancelOpen] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);

    useEffect(() => {
        let cancelled = false;
        getBookingById(id)
            .then((data) => {
                if (!cancelled) setBooking(data);
            })
            .catch((err) => {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load booking.");
            });
        return () => {
            cancelled = true;
        };
    }, [id]);

    async function handleCancel() {
        setIsCancelling(true);
        setError("");
        try {
            await cancelBooking(id);
            setBooking((current) => (current ? { ...current, status: "cancelled" } : current));
            setNotice("Your booking request was cancelled.");
            setIsCancelOpen(false);
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to cancel booking.");
        } finally {
            setIsCancelling(false);
        }
    }

    return (
        <main className="py-10">
            <Container className="flex max-w-3xl flex-col gap-6">
                <h1 className="font-heading text-3xl font-semibold">Booking details</h1>

                {error && !booking && (
                    <ErrorState title="Could not load this booking" description={error} />
                )}
                {!booking && !error && <LoadingState label="Loading booking..." />}

                {notice && (
                    <p role="status" className="rounded-lg bg-secondary px-4 py-3 text-sm font-medium">
                        {notice}
                    </p>
                )}
                {error && booking && (
                    <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                        {error}
                    </p>
                )}

                {booking && (
                    <>
                        <Card>
                            <CardContent className="flex flex-wrap items-start justify-between gap-4 p-6">
                                <div className="flex items-center gap-4">
                                    {booking.packageSnapshot.image && (
                                        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-secondary">
                                            <Image
                                                src={booking.packageSnapshot.image}
                                                alt=""
                                                fill
                                                className="object-cover"
                                                unoptimized
                                            />
                                        </div>
                                    )}
                                    <div>
                                        <h2 className="font-heading text-xl font-semibold">
                                            {booking.packageSnapshot.name}
                                        </h2>
                                        <p className="text-sm text-muted-foreground">
                                            with {booking.manager?.name ?? "your catering manager"}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <BookingStatusBadge status={booking.status} />
                                    <PaymentStatusBadge status={booking.paymentStatus} />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Event information</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
                                <p><span className="text-muted-foreground">Event type:</span> {booking.eventType}</p>
                                <p><span className="text-muted-foreground">Event date:</span> {formatDate(booking.eventDate)}</p>
                                <p><span className="text-muted-foreground">Location:</span> {booking.eventLocation}</p>
                                <p><span className="text-muted-foreground">Guests:</span> {booking.guestCount}</p>
                                <p><span className="text-muted-foreground">Price per person:</span> ${booking.pricePerPerson}</p>
                                <p><span className="text-muted-foreground">Total amount:</span> <strong>${booking.totalAmount}</strong> {booking.currency}</p>
                                <p className="sm:col-span-2">
                                    <span className="text-muted-foreground">Special instructions:</span>{" "}
                                    {booking.specialInstructions || "None"}
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Booked menu</CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3">
                                {booking.packageSnapshot.menuItems.map((item, index) => (
                                    <div key={index} className="flex items-center justify-between gap-3">
                                        <p className="text-sm font-medium">{item.name}</p>
                                        <Badge variant="outline">{item.foodCategory}</Badge>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        {booking.status === "completed" && booking.paymentStatus === "pending" && (
                            <Card className="border-accent bg-accent/10 shadow-none">
                                <CardContent className="p-6">
                                    <p className="font-semibold">Event completed — payment pending</p>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Secure online payment for the full amount (${booking.totalAmount}) will be
                                        available here in the payment phase. No action is needed from you yet.
                                    </p>
                                </CardContent>
                            </Card>
                        )}

                        {booking.status === "pending" && (
                            <div>
                                <Button variant="destructive" onClick={() => setIsCancelOpen(true)}>
                                    Cancel booking request
                                </Button>
                            </div>
                        )}
                        {booking.status !== "pending" && booking.status !== "cancelled" && (
                            <p className="text-sm text-muted-foreground">
                                Current stage: {BOOKING_STATUS_LABELS[booking.status]}. Only pending requests can be
                                cancelled.
                            </p>
                        )}
                    </>
                )}

                <ConfirmDialog
                    open={isCancelOpen}
                    onOpenChange={setIsCancelOpen}
                    title="Cancel this booking request?"
                    description="Your pending request will be cancelled and the manager will no longer be able to accept it."
                    confirmLabel="Cancel booking"
                    isConfirming={isCancelling}
                    onConfirm={handleCancel}
                />
            </Container>
        </main>
    );
}
