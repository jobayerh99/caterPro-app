"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, signIn, signUp, useSession } from "@/lib/auth-client";
import { dashboardForRole } from "@/lib/auth-routing";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

function SignUpForm() {
    const router = useRouter();
    const { data: session, isPending } = useSession();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!isPending && session?.user) {
            router.replace(dashboardForRole(session.user.role));
        }
    }, [isPending, session, router]);

    async function redirectAfterAuth() {
        const { data } = await authClient.getSession();
        router.push('/');
        router.refresh();
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setIsSubmitting(true);
        try {
            // New accounts always receive the "customer" role server-side;
            // no role is ever sent from here (the field is input:false).
            const { error } = await signUp.email({ name, email, password });
            if (error) {
                const message = error.message || "Unable to create account. Please try again.";
                setError(message);
                toast.error("Registration failed", { description: message });
                return;
            }
            toast.success("Account created — welcome to CaterPro");
            await redirectAfterAuth();
        } catch {
            setError("Unable to create account right now. Please try again.");
            toast.error("Unable to create account right now. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleGoogle() {
        setError("");
        await signIn.social({ provider: "google" });
    }

    if (isPending) {
        return <p className="text-sm text-muted-foreground">Loading session...</p>;
    }

    const inputClassName =
        "rounded-lg border bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring";

    return (
        <div className="flex w-full max-w-md flex-col gap-4 rounded-3xl border border-border bg-card p-8 shadow-md">
            <div className="flex flex-col gap-1">
                <h1 className="font-heading text-3xl font-semibold">Create your account</h1>
                <p className="text-sm text-muted-foreground">Register as a CaterPro customer.</p>
            </div>

            {error && (
                <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {error}
                </p>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
                <label className="flex flex-col gap-1 text-sm font-medium" htmlFor="name">
                    Full name
                    <input
                        id="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={inputClassName}
                        placeholder="Your name"
                    />
                </label>
                <label className="flex flex-col gap-1 text-sm font-medium" htmlFor="email">
                    Email
                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={inputClassName}
                        placeholder="you@example.com"
                    />
                </label>
                <label className="flex flex-col gap-1 text-sm font-medium" htmlFor="password">
                    Password
                    <input
                        id="password"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={inputClassName}
                        placeholder="At least 8 characters"
                    />
                </label>
                <label className="flex flex-col gap-1 text-sm font-medium" htmlFor="confirmPassword">
                    Confirm password
                    <input
                        id="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={inputClassName}
                        placeholder="Repeat your password"
                    />
                </label>
                <Button
                    type="submit"
                    disabled={isSubmitting || !name || !email || !password || !confirmPassword}
                >
                    {isSubmitting ? "Creating account..." : "Create Account"}
                </Button>
            </form>

            <Button type="button" variant="outline" onClick={handleGoogle}>
                Continue with Google
            </Button>

            <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/sign-in" className="font-medium text-foreground underline underline-offset-4">
                    Sign in
                </Link>
            </p>
        </div>
    );
}

export default function SignUpPage() {
    return (
        <main className="flex flex-1 items-center justify-center p-6 py-16">
            <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
                <SignUpForm />
            </Suspense>
        </main>
    );
}
