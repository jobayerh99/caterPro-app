"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient, signIn, useSession } from "@/lib/auth-client";
import { dashboardForRole, safeCallbackURL } from "@/lib/auth-routing";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

function SignInForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackURL = safeCallbackURL(searchParams.get("callbackURL"));
    const { data: session, isPending } = useSession();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Already authenticated: go straight to the role dashboard (no form flash).
    useEffect(() => {
        if (!isPending && session?.user) {
            router.replace(callbackURL ?? dashboardForRole(session.user.role));
        }
    }, [isPending, session, callbackURL, router]);

    async function redirectAfterAuth() {
        const { data } = await authClient.getSession();
        router.push('/');
        router.refresh();
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);
        try {
            const { error } = await signIn.email({ email, password, rememberMe: true });
            if (error) {
                const message = error.message || "Invalid email or password. Please try again.";
                setError(message);
                toast.error("Sign-in failed", { description: message });
                return;
            }
            toast.success("Welcome back to CaterPro");
            await redirectAfterAuth();
        } catch {
            setError("Unable to sign in right now. Please try again.");
            toast.error("Unable to sign in right now. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleGoogle() {
        setError("");
        await signIn.social({
            provider: "google",
            callbackURL: callbackURL ?? undefined,
        });
    }

    if (isPending) {
        return <p className="text-sm text-muted-foreground">Loading session...</p>;
    }

    return (
        <div className="flex w-full max-w-md flex-col gap-4 rounded-3xl border border-border bg-card p-8 shadow-md">
            <div className="flex flex-col gap-1">
                <h1 className="font-heading text-3xl font-semibold">Welcome back</h1>
                <p className="text-sm text-muted-foreground">Sign in to your CaterPro account.</p>
            </div>

            {error && (
                <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {error}
                </p>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
                <label className="flex flex-col gap-1 text-sm font-medium" htmlFor="email">
                    Email
                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="rounded-lg border bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        placeholder="you@example.com"
                    />
                </label>
                <label className="flex flex-col gap-1 text-sm font-medium" htmlFor="password">
                    Password
                    <input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="rounded-lg border bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        placeholder="Your password"
                    />
                </label>
                <Button type="submit" disabled={isSubmitting || !email || !password}>
                    {isSubmitting ? "Signing in..." : "Sign In"}
                </Button>
            </form>

            <Button type="button" variant="outline" onClick={handleGoogle}>
                Continue with Google
            </Button>

            <p className="text-sm text-muted-foreground">
                New to CaterPro?{" "}
                <Link href="/sign-up" className="font-medium text-foreground underline underline-offset-4">
                    Create an account
                </Link>
            </p>
        </div>
    );
}

export default function SignInPage() {
    return (
        <main className="flex flex-1 items-center justify-center p-6 py-16">
            <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
                <SignInForm />
            </Suspense>
        </main>
    );
}
