"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { getMyProfile, updateMyProfile } from "@/lib/api/user";
import { useSession } from "@/lib/auth-client";
import { uploadPackageImage } from "@/lib/api/package";
import type { ProfileUpdatePayload, UserProfile } from "@/lib/type/user";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { UserAvatar } from "@/components/layout/user-avatar";
import { toast } from "sonner";
import { ErrorState, LoadingState } from "@/components/states/feedback-states";

/**
 * Shared profile form. The backend whitelist decides which fields each
 * role may save (customers: personal + address; managers: + business).
 * Email/role are displayed read-only and are never submitted.
 */
export function ProfileForm({ variant }: { variant: "customer" | "manager" | "admin" }) {
    const router = useRouter();
    // Refetching the Better Auth session after saving makes the navbar avatar
    // (driven by useSession) update immediately instead of waiting for the
    // 5-minute cookie cache to expire.
    const { refetch: refetchSession } = useSession();
    const [loadAttempt, setLoadAttempt] = useState(0);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loadError, setLoadError] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [uploadingField, setUploadingField] = useState<string | null>(null);

    const [name, setName] = useState("");
    const [image, setImage] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [address, setAddress] = useState("");
    const [businessName, setBusinessName] = useState("");
    const [businessDescription, setBusinessDescription] = useState("");
    const [businessAddress, setBusinessAddress] = useState("");
    const [businessImage, setBusinessImage] = useState("");

    useEffect(() => {
        let cancelled = false;
        getMyProfile()
            .then((data) => {
                if (cancelled) return;
                setProfile(data);
                setName(data.name ?? "");
                setImage(data.image ?? "");
                setPhoneNumber(data.phoneNumber ?? "");
                setAddress(data.address ?? "");
                setBusinessName(data.businessName ?? "");
                setBusinessDescription(data.businessDescription ?? "");
                setBusinessAddress(data.businessAddress ?? "");
                setBusinessImage(data.businessImage ?? "");
            })
            .catch((err) => {
                if (!cancelled) setLoadError(err instanceof Error ? err.message : "Failed to load profile.");
            });
        return () => {
            cancelled = true;
        };
    }, [loadAttempt]);

    async function handleUpload(field: string, file: File | undefined, apply: (url: string) => void) {
        if (!file) return;
        setError("");
        setUploadingField(field);
        try {
            apply(await uploadPackageImage(file));
        } catch (err) {
            const message = err instanceof Error ? err.message : "Image upload failed.";
            setError(message);
            toast.error("Image upload failed", { description: message });
        } finally {
            setUploadingField(null);
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setNotice("");
        if (!name.trim()) return setError("Name is required.");

        const payload: ProfileUpdatePayload = {
            name: name.trim(),
            phoneNumber: phoneNumber.trim(),
            address: address.trim(),
        };
        // Only send image fields the user actually changed, so editing other
        // fields can never clear an existing avatar. Clearing the profile
        // image restores the preserved Google picture server-side (if any).
        if (image !== (profile?.image ?? "")) payload.image = image;
        if (variant === "manager") {
            payload.businessName = businessName.trim();
            payload.businessDescription = businessDescription.trim();
            payload.businessAddress = businessAddress.trim();
            if (businessImage !== (profile?.businessImage ?? "")) payload.businessImage = businessImage;
        }

        setIsSaving(true);
        try {
            const updated = await updateMyProfile(payload);
            setProfile(updated);
            setImage(updated.image ?? "");
            setBusinessImage(updated.businessImage ?? "");
            setNotice("Profile updated successfully.");
            toast.success("Profile updated successfully");
            // Bypass the 5-minute session cookie cache: a plain refetch serves
            // the stale cached `image` from sign-in time, so the navbar would
            // keep showing the old avatar (verified live).
            await refetchSession({ query: { disableCookieCache: true } });
            router.refresh();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to update profile.";
            setError(message);
            toast.error("Could not update profile", { description: message });
        } finally {
            setIsSaving(false);
        }
    }

    if (loadError)
        return (
            <ErrorState
                title="Could not load profile"
                description={loadError}
                onRetry={() => {
                    setLoadError("");
                    setLoadAttempt((n) => n + 1);
                }}
            />
        );
    if (!profile) return <LoadingState label="Loading profile..." />;

    const isManager = variant === "manager";

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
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

            <Card>
                <CardHeader>
                    <CardTitle>Personal information</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField id="profile-name" label="Full name">
                        <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} />
                    </FormField>
                    <FormField id="profile-email" label="Email (cannot be changed)" hint="Your sign-in email">
                        <Input id="profile-email" value={profile.email} disabled readOnly />
                    </FormField>
                    <FormField id="profile-phone" label="Contact number">
                        <Input
                            id="profile-phone"
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="+880 1XXX-XXXXXX"
                        />
                    </FormField>
                    {!isManager && (
                        <FormField id="profile-address" label="Address">
                            <Input
                                id="profile-address"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="Your address"
                            />
                        </FormField>
                    )}
                    <div className="sm:col-span-2">
                        <FormField id="profile-image" label="Profile image">
                            <div className="flex flex-wrap items-center gap-3">
                                <UserAvatar name={name} image={image} size={64} />
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={uploadingField === "image"}
                                    onClick={() => document.getElementById("profile-image-file")?.click()}
                                >
                                    {uploadingField === "image" ? "Uploading..." : "Upload image"}
                                </Button>
                                {image && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        disabled={uploadingField === "image"}
                                        onClick={() => setImage("")}
                                    >
                                        Remove image
                                    </Button>
                                )}
                                <input
                                    id="profile-image-file"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    className="sr-only"
                                    onChange={(e) => handleUpload("image", e.target.files?.[0], setImage)}
                                />
                            </div>
                        </FormField>
                    </div>
                    {isManager && (
                        <div className="sm:col-span-2">
                            <FormField id="profile-address" label="Address">
                                <Input
                                    id="profile-address"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    placeholder="Your address"
                                />
                            </FormField>
                        </div>
                    )}
                </CardContent>
            </Card>

            {isManager && (
                <Card>
                    <CardHeader>
                        <CardTitle>Business information</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 sm:grid-cols-2">
                        <FormField id="biz-name" label="Business name">
                            <Input id="biz-name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Royal Catering Co." />
                        </FormField>
                        <FormField id="biz-address" label="Business address">
                            <Input id="biz-address" value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} />
                        </FormField>
                        <div className="sm:col-span-2">
                            <FormField id="biz-desc" label="Business description">
                                <Textarea
                                    id="biz-desc"
                                    value={businessDescription}
                                    onChange={(e) => setBusinessDescription(e.target.value)}
                                    placeholder="Tell customers about your catering business"
                                />
                            </FormField>
                        </div>
                        <div className="sm:col-span-2">
                            <FormField id="biz-image" label="Business image">
                                <div className="flex flex-wrap items-center gap-3">
                                    {businessImage && (
                                        <Image src={businessImage} alt="" width={160} height={100} className="aspect-video w-40 rounded-xl border border-border object-cover" unoptimized />
                                    )}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={uploadingField === "businessImage"}
                                        onClick={() => document.getElementById("biz-image-file")?.click()}
                                    >
                                        {uploadingField === "businessImage" ? "Uploading..." : "Upload business image"}
                                    </Button>
                                    <input
                                        id="biz-image-file"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/gif"
                                        className="sr-only"
                                        onChange={(e) => handleUpload("businessImage", e.target.files?.[0], setBusinessImage)}
                                    />
                                </div>
                            </FormField>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div>
                <Button type="submit" size="lg" disabled={isSaving || uploadingField !== null}>
                    {isSaving ? "Saving..." : "Save profile"}
                </Button>
            </div>
        </form>
    );
}
