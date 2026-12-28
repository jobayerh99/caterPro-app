"use client";

import { use, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { getPackageById } from "@/lib/api/package";
import { useSession } from "@/lib/auth-client";
import { createBooking } from "@/lib/api/booking";
import { EVENT_TYPES } from "@/lib/type/booking";
import type { PublicPackageDetail as PackageDetail } from "@/lib/type/package";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { toast } from "sonner";
import { ErrorState, LoadingState } from "@/components/states/feedback-states";

export default function BookPackagePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();

    const [pkg, setPkg] = useState<PackageDetail | null>(null);
    const [loadError, setLoadError] = useState("");
    const [eventType, setEventType] = useState<string>(EVENT_TYPES[0]);
    const [eventDate, setEventDate] = useState("");
    const [eventLocation, setEventLocation] = useState("");
    const [guestCount, setGuestCount] = useState("");
    const [specialInstructions, setSpecialInstructions] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { data: session, isPending: isSessionPending } = useSession();

    // Guests must sign in first (with a return URL back to this page).
    useEffect(() => {
        if (!isSessionPending && !session?.user) {
            router.replace(`/sign-in?callbackURL=${encodeURIComponent(`/packages/${id}/book`)}`);
        }
    }, [isSessionPending, session, id, router]);

    useEffect(() => {
        let cancelled = false;
        getPackageById(id)
            .then((data) => {
                if (!cancelled) setPkg(data);
            })
            .catch((err) => {
                if (!cancelled)
                    setLoadError(err instanceof Error ? err.message : "This package could not be loaded.");
            });
        return () => {
            cancelled = true;
        };
    }, [id]);

    const guests = Number(guestCount);
    const estimatedTotal =
        pkg && Number.isInteger(guests) && guests > 0 ? pkg.pricePerPerson * guests : null;

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!pkg) return;
        setError("");

        if (!eventDate) return setError("Please choose an event date.");
        const today = new Date().toISOString().slice(0, 10);
        if (eventDate < today) return setError("Event date cannot be in the past.");
        if (!eventLocation.trim()) return setError("Event location is required.");
        if (!Number.isInteger(guests) || guests < 1) return setError("Guest count must be at least 1.");
        if (guests < pkg.minGuestCount) {
            return setError(`This package requires a minimum of ${pkg.minGuestCount} guests.`);
        }

        setIsSubmitting(true);
        try {
            const result = await createBooking({
                packageId: pkg._id,
                eventType,
                eventDate,
                eventLocation: eventLocation.trim(),
                guestCount: guests,
                specialInstructions: specialInstructions.trim(),
            });
            toast.success("Booking request submitted");
            router.push(`/dashboard/customer/bookings/${result.insertedId}`);
            router.refresh();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to submit booking request.";
            setError(message);
            toast.error("Could not submit booking", { description: message });
        } finally {
            setIsSubmitting(false);
        }
    }

    if (loadError) {
        return (
            <main className="py-16">
                <Container>
                    <ErrorState title="Package unavailable" description={loadError} />
                </Container>
            </main>
        );
    }

    if (!pkg) {
        return (
            <main className="py-16">
                <Container>
                    <LoadingState label="Loading package..." />
                </Container>
            </main>
        );
    }

    const selectClassName =
        "flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";
    const today = new Date().toISOString().slice(0, 10);

    return (
        <main className="py-12 sm:py-16">
            <Container className="flex max-w-3xl flex-col gap-8">
                <div className="flex flex-col gap-1">
                    <h1 className="font-heading text-3xl font-semibold sm:text-4xl">Book this package</h1>
                    <p className="text-sm text-muted-foreground">
                        Send a booking request — the catering manager will review and respond.
                    </p>
                </div>

                <Card>
                    <CardContent className="flex gap-4 p-5">
                        {pkg.image && (
                            <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-secondary">
                                <Image src={pkg.image} alt={pkg.name} fill className="object-cover" unoptimized />
                            </div>
                        )}
                        <div className="flex flex-col gap-1">
                            <h2 className="font-heading text-xl font-semibold">{pkg.name}</h2>
                            <p className="text-sm text-muted-foreground">
                                ${pkg.pricePerPerson} per person · Min. {pkg.minGuestCount} guests
                            </p>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                                {pkg.menuItems.map((item, index) => (
                                    <Badge key={index} variant="outline">
                                        {item.name}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {error && (
                    <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                        {error}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField id="event-type" label="Event type">
                            <select
                                id="event-type"
                                value={eventType}
                                onChange={(e) => setEventType(e.target.value)}
                                className={selectClassName}
                            >
                                {EVENT_TYPES.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </FormField>
                        <FormField id="event-date" label="Event date">
                            <Input
                                id="event-date"
                                type="date"
                                min={today}
                                value={eventDate}
                                onChange={(e) => setEventDate(e.target.value)}
                            />
                        </FormField>
                        <div className="sm:col-span-2">
                            <FormField id="event-location" label="Event location">
                                <Input
                                    id="event-location"
                                    value={eventLocation}
                                    onChange={(e) => setEventLocation(e.target.value)}
                                    placeholder="Venue name and address"
                                />
                            </FormField>
                        </div>
                        <FormField id="guest-count" label="Guest count" hint={`Minimum ${pkg.minGuestCount} guests`}>
                            <Input
                                id="guest-count"
                                type="number"
                                min="1"
                                step="1"
                                value={guestCount}
                                onChange={(e) => setGuestCount(e.target.value)}
                                placeholder="e.g. 100"
                            />
                        </FormField>
                        <div className="flex flex-col justify-end pb-1">
                            <p className="text-sm text-muted-foreground">
                                Estimated total:{" "}
                                <span className="font-heading text-lg font-semibold text-foreground">
                                    {estimatedTotal !== null ? `$${estimatedTotal.toLocaleString()}` : "—"}
                                </span>
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Preview only — the final amount is calculated and confirmed by the backend.
                            </p>
                        </div>
                        <div className="sm:col-span-2">
                            <FormField id="instructions" label="Special instructions (optional)">
                                <Textarea
                                    id="instructions"
                                    value={specialInstructions}
                                    onChange={(e) => setSpecialInstructions(e.target.value)}
                                    placeholder="Anything the catering team should know"
                                />
                            </FormField>
                        </div>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">How payment works</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm leading-relaxed text-muted-foreground">
                                No payment is taken now. Your booking starts as a pending request for
                                the manager to accept. You will pay the full confirmed amount only
                                after your event is completed.
                            </p>
                        </CardContent>
                    </Card>

                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" size="lg" disabled={isSubmitting}>
                            {isSubmitting ? "Submitting request..." : "Submit Booking Request"}
                        </Button>
                        <Button type="button" variant="outline" size="lg" onClick={() => router.push(`/packages/${id}`)}>
                            Back to package
                        </Button>
                    </div>
                </form>
            </Container>
        </main>
    );
}
