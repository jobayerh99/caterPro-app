"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyCheckoutSession } from "@/lib/api/payment";
import type { CheckoutVerifyResponse } from "@/lib/type/payment";
import { Container } from "@/components/layout/container";
import { PaymentStatusBadge } from "@/components/bookings/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ErrorState, LoadingState } from "@/components/states/feedback-states";

const VERIFY_TIMEOUT_MS = 20000;

function PaymentSuccessContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const sessionId = searchParams.get("session_id")?.trim() ?? "";

    const [result, setResult] = useState<CheckoutVerifyResponse | null>(null);
    const [error, setError] = useState("");
    const [isVerifying, setIsVerifying] = useState(Boolean(sessionId));
    const inFlightRef = useRef<string | null>(null);

    const runVerification = useCallback(async (id: string) => {
        if (!id || inFlightRef.current === id) return;
        inFlightRef.current = id;
        setIsVerifying(true);
        setError("");
        try {
            const timeoutPromise = new Promise<never>((_, reject) => {
                setTimeout(() => reject(new Error("Payment verification timed out. Please retry.")), VERIFY_TIMEOUT_MS);
            });
            const verified = await Promise.race([verifyCheckoutSession(id), timeoutPromise]);
            setResult(verified);
            if (verified.verified) {
                toast.success("Payment confirmed — thank you!");
            }
            router.refresh();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Could not verify payment.";
            setError(message);
            toast.error("Payment verification failed", { description: message });
        } finally {
            inFlightRef.current = null;
            setIsVerifying(false);
        }
    }, [router]);

    useEffect(() => {
        if (!sessionId) return;
        const timer = setTimeout(() => {
            void runVerification(sessionId);
        }, 0);
        return () => clearTimeout(timer);
    }, [sessionId, runVerification]);

    return (
        <main className="py-14">
            <Container className="flex max-w-2xl flex-col gap-6">
                {!sessionId ? (
                    <div className="flex flex-col gap-4">
                        <ErrorState
                            title="Missing Stripe session reference"
                            description="We could not find a checkout session ID in this page URL."
                        />
                        <div>
                            <Link href="/dashboard/customer/bookings">
                                <Button>Back to My Bookings</Button>
                            </Link>
                        </div>
                    </div>
                ) : isVerifying ? (
                    <Card>
                        <CardContent className="py-10">
                            <LoadingState label="Verifying your Stripe payment with CaterPro..." />
                        </CardContent>
                    </Card>
                ) : error ? (
                    <div className="flex flex-col gap-4">
                        <ErrorState
                            title="Payment verification did not complete"
                            description={error}
                            onRetry={() => runVerification(sessionId)}
                        />
                        <div>
                            <Link href="/dashboard/customer/bookings">
                                <Button variant="outline">View My Bookings</Button>
                            </Link>
                        </div>
                    </div>
                ) : result?.verified ? (
                    <Card className="border-primary/30 shadow-sm">
                        <CardHeader>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <CardTitle className="font-heading text-2xl">Payment Confirmed</CardTitle>
                                <PaymentStatusBadge status={result.payment.paymentStatus} />
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-5">
                            <p className="text-sm text-muted-foreground">
                                {result.alreadyVerified
                                    ? "Your payment has already been verified and recorded."
                                    : "Thank you. Your payment has been verified directly with Stripe."}
                            </p>

                            <dl className="grid gap-2.5 rounded-xl border border-border bg-secondary/30 p-4 text-sm sm:grid-cols-2">
                                <div>
                                    <dt className="text-muted-foreground">Transaction reference</dt>
                                    <dd className="font-mono text-xs font-medium">{result.payment._id}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">Booking ID</dt>
                                    <dd className="font-mono text-xs font-medium">{result.booking._id}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">Verified amount</dt>
                                    <dd className="font-heading text-lg font-semibold">
                                        ${result.payment.amount.toLocaleString()} {result.payment.currency}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">Payment method</dt>
                                    <dd className="font-medium">{result.payment.paymentMethod || "card"}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">Event status</dt>
                                    <dd className="font-medium capitalize">{result.booking.status}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">Payment date</dt>
                                    <dd className="font-medium">
                                        {result.payment.paidAt
                                            ? new Date(result.payment.paidAt).toLocaleString()
                                            : new Date(result.payment.createdAt).toLocaleString()}
                                    </dd>
                                </div>
                            </dl>

                            <div className="flex flex-wrap gap-3">
                                <Link href={`/dashboard/customer/bookings/${result.booking._id}`}>
                                    <Button>View Booking Details</Button>
                                </Link>
                                <Link href="/dashboard/customer">
                                    <Button variant="outline">Customer Dashboard</Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                ) : null}
            </Container>
        </main>
    );
}

export default function PaymentSuccessPage() {
    return (
        <Suspense fallback={<LoadingState label="Loading payment verification..." />}>
            <PaymentSuccessContent />
        </Suspense>
    );
}
