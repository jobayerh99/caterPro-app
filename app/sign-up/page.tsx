"use client";

import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, signIn, signUp, useSession } from "@/lib/auth-client";
import { dashboardForRole } from "@/lib/auth-routing";
import { uploadSignupImage } from "@/lib/api/package";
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

    // Optional profile photo (uploaded before registration). previewUrl is a
    // TEMPORARY blob URL for instant feedback only — never persisted.
    // uploadedUrl is the permanent ImgBB URL saved into Better Auth's native
    // `image` field at sign-up. (Hooks must stay above the isPending return.)
    const [previewUrl, setPreviewUrl] = useState("");
    const [uploadedUrl, setUploadedUrl] = useState("");
    const [photoState, setPhotoState] = useState<"none" | "uploading" | "uploaded" | "failed">("none");
    const [photoError, setPhotoError] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const uploadSeqRef = useRef(0);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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
        if (photoState === "uploading") {
            setError("Please wait for your profile photo upload to finish.");
            return;
        }
        if (photoState === "failed") {
            setError("Your profile photo did not upload. Remove it or choose another photo to continue.");
            return;
        }

        setIsSubmitting(true);
        try {
            // New accounts always receive the "customer" role server-side;
            // no role is ever sent from here (the field is input:false).
            // The uploaded permanent ImgBB URL goes into Better Auth's native
            // `image` field (no duplicate profile-image field is created).
            const { error } = await signUp.email({
                name,
                email,
                password,
                ...(uploadedUrl ? { image: uploadedUrl } : {}),
            });
            if (error) {
                const message = error.message || "Unable to create account. Please try again.";
                setError(message);
                toast.error("Registration failed", { description: message });
                return;
            }

            // Verify the image actually persisted in the authenticated
            // session. If this Better Auth build ignored it at signup, save
            // it now via the authenticated update-user flow — the account
            // itself already exists and is never recreated.
            if (uploadedUrl) {
                const { data: fresh } = await authClient.getSession({
                    query: { disableCookieCache: true },
                });
                if (fresh?.user?.image !== uploadedUrl) {
                    const update = await authClient.updateUser({ image: uploadedUrl });
                    if (update.error) {
                        toast.warning("Account created, but your profile photo could not be saved.", {
                            description: "You can add or change it anytime from your profile page.",
                        });
                    }
                }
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

    function clearPhoto() {
        uploadSeqRef.current += 1;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl("");
        setUploadedUrl("");
        setPhotoState("none");
        setPhotoError("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    async function handlePhotoSelect(file: File | undefined) {
        if (!file) return;
        setPhotoError("");
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            const message = "Please choose a JPEG, PNG, or WebP photo.";
            setPhotoError(message);
            toast.error("Unsupported image type", { description: message });
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            const message = "Profile photo must be 5 MB or smaller.";
            setPhotoError(message);
            toast.error("Photo too large", { description: message });
            return;
        }

        const seq = ++uploadSeqRef.current;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(URL.createObjectURL(file));
        setUploadedUrl("");
        setPhotoState("uploading");
        try {
            const url = await uploadSignupImage(file);
            if (uploadSeqRef.current !== seq) return;
            setUploadedUrl(url);
            setPhotoState("uploaded");
            toast.success("Profile photo uploaded");
        } catch (err) {
            if (uploadSeqRef.current !== seq) return;
            const message = err instanceof Error ? err.message : "Photo upload failed. Please try again.";
            setPhotoState("failed");
            setPhotoError(message);
            toast.error("Photo upload failed", { description: message });
        }
    }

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
                <div className="flex flex-col gap-2">
                    <span id="signup-photo-label" className="text-sm font-medium">
                        Profile Photo (Optional)
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                        {previewUrl ? (
                            // Temporary local preview only (blob URL) — the persisted
                            // image is the permanent uploadedUrl sent at signup.
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={previewUrl}
                                alt="Profile photo preview"
                                className="h-20 w-20 rounded-full object-cover"
                            />
                        ) : (
                            <span
                                aria-hidden="true"
                                className="flex h-20 w-20 items-center justify-center rounded-full bg-accent font-heading text-xl font-semibold text-accent-foreground"
                            >
                                {name.trim().charAt(0).toUpperCase() || "?"}
                            </span>
                        )}
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={isSubmitting || photoState === "uploading"}
                                onClick={() => fileInputRef.current?.click()}
                                aria-labelledby="signup-photo-label"
                            >
                                {photoState === "uploading"
                                    ? "Uploading…"
                                    : previewUrl
                                      ? "Change Photo"
                                      : "Upload Photo"}
                            </Button>
                            {previewUrl && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    disabled={isSubmitting || photoState === "uploading"}
                                    onClick={clearPhoto}
                                >
                                    Remove
                                </Button>
                            )}
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            aria-label="Upload profile photo (JPEG, PNG or WebP, up to 5 MB)"
                            onChange={(e) => {
                                void handlePhotoSelect(e.target.files?.[0]);
                            }}
                        />
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Choose a photo from your device (JPEG, PNG or WebP, up to 5 MB). You can
                        change it later from your profile.
                    </p>
                    {photoState === "uploading" && (
                        <p role="status" className="text-xs font-medium text-primary">
                            Uploading your photo…
                        </p>
                    )}
                    {photoState === "uploaded" && (
                        <p role="status" className="text-xs font-medium text-primary">
                            Photo uploaded — it will be saved with your account.
                        </p>
                    )}
                    {photoError && (
                        <p role="alert" className="text-xs font-medium text-destructive">
                            {photoError}
                        </p>
                    )}
                </div>

                <Button
                    type="submit"
                    disabled={
                        isSubmitting ||
                        photoState === "uploading" ||
                        photoState === "failed" ||
                        !name ||
                        !email ||
                        !password ||
                        !confirmPassword
                    }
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
