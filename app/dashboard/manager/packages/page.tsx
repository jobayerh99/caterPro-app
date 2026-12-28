"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { deletePackage, getOwnPackages } from "@/lib/api/package";
import type { CateringPackage } from "@/lib/type/package";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/feedback-states";

export default function ManagerPackagesPage() {
    const [packages, setPackages] = useState<CateringPackage[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [deletingPackage, setDeletingPackage] = useState<CateringPackage | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const loadPackages = useCallback(async () => {
        setIsLoading(true);
        setError("");
        try {
            setPackages(await getOwnPackages());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load packages.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const data = await getOwnPackages();
                if (!cancelled) setPackages(data);
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load packages.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    async function handleDelete() {
        if (!deletingPackage) return;
        setIsDeleting(true);
        setError("");
        try {
            await deletePackage(deletingPackage._id);
            setNotice(`"${deletingPackage.name}" was deleted.`);
            toast.success("Package deleted");
            setDeletingPackage(null);
            await loadPackages();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to delete package.";
            setError(message);
            toast.error("Could not delete package", { description: message });
        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-2xl font-semibold">My Packages</h2>
                <Link href="/dashboard/manager/packages/new">
                    <Button>Create Package</Button>
                </Link>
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
                <LoadingState label="Loading your packages..." />
            ) : error && packages.length === 0 ? (
                <ErrorState
                    title="Could not load packages"
                    description="Please check your connection and try again."
                    onRetry={loadPackages}
                />
            ) : packages.length === 0 ? (
                <EmptyState
                    title="No packages yet"
                    description="Create your first catering package with its included menu items to start receiving bookings."
                    action={
                        <Link href="/dashboard/manager/packages/new">
                            <Button>Create Package</Button>
                        </Link>
                    }
                />
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {packages.map((pkg) => (
                        <Card key={pkg._id} className="flex flex-col overflow-hidden transition-shadow hover:shadow-md">
                            <div className="relative aspect-[16/10] bg-secondary">
                                {pkg.image ? (
                                    <Image src={pkg.image} alt={pkg.name} fill className="object-cover" unoptimized />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                                        No image
                                    </div>
                                )}
                                <Badge variant={pkg.isAvailable ? "gold" : "secondary"} className="absolute top-3 right-3">
                                    {pkg.isAvailable ? "Available" : "Unavailable"}
                                </Badge>
                            </div>
                            <div className="flex flex-1 flex-col gap-1.5 p-5">
                                <h3 className="font-heading text-lg font-semibold">{pkg.name}</h3>
                                <p className="text-sm text-muted-foreground">
                                    {pkg.categoryName ?? "Category"} · {pkg.menuItems.length} menu item
                                    {pkg.menuItems.length === 1 ? "" : "s"}
                                </p>
                                <p className="text-sm">
                                    <span className="font-semibold">${pkg.pricePerPerson}</span> per person · Min.{" "}
                                    {pkg.minGuestCount} guests
                                </p>
                                <div className="mt-auto flex gap-2 pt-3">
                                    <Link href={`/dashboard/manager/packages/${pkg._id}/edit`}>
                                        <Button variant="outline" size="sm">
                                            Edit
                                        </Button>
                                    </Link>
                                    <Button variant="destructive" size="sm" onClick={() => setDeletingPackage(pkg)}>
                                        Delete
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            <ConfirmDialog
                open={deletingPackage !== null}
                onOpenChange={(open) => {
                    if (!open) setDeletingPackage(null);
                }}
                title="Delete package?"
                description={`"${deletingPackage?.name}" will be permanently deleted. This cannot be undone.`}
                confirmLabel="Delete package"
                isConfirming={isDeleting}
                onConfirm={handleDelete}
            />
        </div>
    );
}
