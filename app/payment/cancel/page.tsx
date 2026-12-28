"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createCheckoutSession } from "@/lib/api/payment";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { LoadingState } from "@/components/states/feedback-states";

function PaymentCancelContent() {
    const searchParams = useSearchParams();
    const bookingId = searchParams.get("bookingId")?.trim() ?? "";
    const [isRetrying, setIsRetrying] = useState(false);
    const [error, setError] = useState("");

    async function handleRetry() {
        if (!bookingId || isRetrying) return;
        setIsRetrying(true);
        setError("");
        try {
            const session = await createCheckoutSession(bookingId);
            if (!session.url) {
                throw new Error("Stripe Checkout URL was not returned.");
            }
            toast.success("Redirecting to secure Stripe checkout…");
            window.location.assign(session.url);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Could not restart Stripe Checkout.";
            setError(message);
            toast.error("Could not restart checkout", { description: message });
            setIsRetrying(false);
        }
    }

    return (
        <main className="py-14">
            <Container className="flex max-w-2xl flex-col gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-heading text-2xl">Payment Cancelled</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                        <p className="text-sm leading-relaxed text-muted-foreground">
                            You left the Stripe Checkout page before completing payment. Your booking has not been
                            marked as paid, and you remain signed in so you can complete payment whenever you are ready.
                        </p>

                        {error && (
                            <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                                {error}
                            </p>
                        )}

                        <div className="flex flex-wrap gap-3">
                            {bookingId ? (
                                <>
                                    <Button type="button" disabled={isRetrying} onClick={handleRetry}>
                                        {isRetrying ? "Redirecting to Stripe..." : "Try Payment Again"}
                                    </Button>
                                    <Link href={`/dashboard/customer/bookings/${bookingId}`}>
                                        <Button variant="outline">Back to Booking Details</Button>
                                    </Link>
                                </>
                            ) : (
                                <Link href="/dashboard/customer/bookings">
                                    <Button>View My Bookings</Button>
                                </Link>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </Container>
        </main>
    );
}

export default function PaymentCancelPage() {
    return (
        <Suspense fallback={<LoadingState label="Loading..." />}>
            <PaymentCancelContent />
        </Suspense>
    );
}
