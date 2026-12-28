"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
    deleteAdminPackage,
    getAdminPackages,
    getAdminUsers,
    updateAdminPackageAvailability,
} from "@/lib/api/admin";
import { getAllCategories } from "@/lib/api/category";
import type { AdminPackage } from "@/lib/type/admin";
import type { Category } from "@/lib/type/category";
import type { UserProfile } from "@/lib/type/user";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/feedback-states";

const PAGE_SIZE = 12;

const selectClassName =
    "flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

function AdminPackagesContent() {
    const searchParams = useSearchParams();
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [category, setCategory] = useState(() => searchParams.get("category") ?? "");
    const [manager, setManager] = useState(() => searchParams.get("manager") ?? "");
    const [availability, setAvailability] = useState<"" | "available" | "unavailable">("");
    const [page, setPage] = useState(1);

    const [packages, setPackages] = useState<AdminPackage[]>([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [categories, setCategories] = useState<Category[]>([]);
    const [managers, setManagers] = useState<UserProfile[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState<AdminPackage | null>(null);
    const [isWorking, setIsWorking] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search.trim()), 400);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        let cancelled = false;
        Promise.all([
            getAllCategories().catch(() => [] as Category[]),
            getAdminUsers({ role: "manager", limit: 50 })
                .then((res) => res.data)
                .catch(() => [] as UserProfile[]),
        ]).then(([cats, mgrs]) => {
            if (cancelled) return;
            setCategories(cats);
            setManagers(mgrs);
        });
        return () => {
            cancelled = true;
        };
    }, []);

    async function load() {
        setIsLoading(true);
        setError("");
        try {
            const res = await getAdminPackages({
                search: debouncedSearch || undefined,
                category: category || undefined,
                manager: manager || undefined,
                availability: availability || undefined,
                page,
                limit: PAGE_SIZE,
            });
            setPackages(res.data);
            setTotal(res.pagination.total);
            setTotalPages(res.pagination.totalPages);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load packages.");
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setIsLoading(true);
            setError("");
            try {
                const res = await getAdminPackages({
                    search: debouncedSearch || undefined,
                    category: category || undefined,
                    manager: manager || undefined,
                    availability: availability || undefined,
                    page,
                    limit: PAGE_SIZE,
                });
                if (cancelled) return;
                setPackages(res.data);
                setTotal(res.pagination.total);
                setTotalPages(res.pagination.totalPages);
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load packages.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [debouncedSearch, category, manager, availability, page]);

    async function handleToggleAvailability(pkg: AdminPackage) {
        setError("");
        setNotice("");
        try {
            await updateAdminPackageAvailability(pkg._id, !pkg.isAvailable);
            setNotice(pkg.isAvailable ? `"${pkg.name}" marked unavailable.` : `"${pkg.name}" made available.`);
            toast.success(pkg.isAvailable ? "Package marked unavailable" : "Package made available");
            await load();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to update availability.";
            setError(message);
            toast.error("Could not update availability", { description: message });
        }
    }

    async function handleDelete() {
        if (!deleting) return;
        setIsWorking(true);
        setError("");
        setNotice("");
        try {
            await deleteAdminPackage(deleting._id);
            setNotice(`"${deleting.name}" deleted.`);
            toast.success("Package deleted");
            setDeleting(null);
            await load();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to delete package.";
            setError(message);
            toast.error("Could not delete package", { description: message });
            setDeleting(null);
        } finally {
            setIsWorking(false);
        }
    }

    const hasFilters = Boolean(search || category || manager || availability);

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading text-2xl font-semibold">Packages</h2>
                {hasFilters && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setSearch("");
                            setDebouncedSearch("");
                            setCategory("");
                            setManager("");
                            setAvailability("");
                            setPage(1);
                        }}
                    >
                        Clear filters
                    </Button>
                )}
            </div>

            <Card>
                <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-pkg-search" className="text-sm font-medium">
                            Search package name
                        </label>
                        <Input
                            id="admin-pkg-search"
                            type="search"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Search..."
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-pkg-category" className="text-sm font-medium">
                            Category
                        </label>
                        <select
                            id="admin-pkg-category"
                            value={category}
                            onChange={(e) => {
                                setCategory(e.target.value);
                                setPage(1);
                            }}
                            className={selectClassName}
                        >
                            <option value="">All categories</option>
                            {categories.map((cat) => (
                                <option key={cat._id} value={cat._id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-pkg-manager" className="text-sm font-medium">
                            Catering Manager
                        </label>
                        <select
                            id="admin-pkg-manager"
                            value={manager}
                            onChange={(e) => {
                                setManager(e.target.value);
                                setPage(1);
                            }}
                            className={selectClassName}
                        >
                            <option value="">All managers</option>
                            {managers.map((mgr) => (
                                <option key={mgr._id} value={mgr._id}>
                                    {mgr.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-pkg-availability" className="text-sm font-medium">
                            Visibility
                        </label>
                        <select
                            id="admin-pkg-availability"
                            value={availability}
                            onChange={(e) => {
                                setAvailability(e.target.value as "" | "available" | "unavailable");
                                setPage(1);
                            }}
                            className={selectClassName}
                        >
                            <option value="">All packages</option>
                            <option value="available">Available</option>
                            <option value="unavailable">Hidden / Unavailable</option>
                        </select>
                    </div>
                </CardContent>
            </Card>

            {notice && (
                <p role="status" className="rounded-lg bg-secondary px-4 py-3 text-sm font-medium">
                    {notice}
                </p>
            )}
            {error && <ErrorState title="Could not complete request" description={error} onRetry={load} />}

            <p className="text-sm text-muted-foreground" role="status">
                {isLoading ? "Loading..." : `${total} package${total === 1 ? "" : "s"} found`}
            </p>

            {isLoading ? (
                <LoadingState label="Loading packages..." />
            ) : packages.length === 0 ? (
                <EmptyState
                    title={hasFilters ? "No packages match your filters" : "No packages yet"}
                    description={
                        hasFilters
                            ? "Try adjusting or clearing your filters."
                            : "Packages published by Catering Managers will appear here."
                    }
                />
            ) : (
                <>
                    <div className="flex flex-col gap-4">
                        {packages.map((pkg) => {
                            const isExpanded = expandedId === pkg._id;
                            return (
                                <Card key={pkg._id}>
                                    <CardContent className="flex flex-col gap-4 p-4">
                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                                            <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl bg-secondary sm:h-28 sm:w-44">
                                                {pkg.image ? (
                                                    <Image src={pkg.image} alt={pkg.name} fill className="object-cover" unoptimized />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                                                        No image
                                                    </div>
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-start justify-between gap-2">
                                                    <div>
                                                        <h3 className="font-heading text-lg font-semibold">{pkg.name}</h3>
                                                        <p className="text-sm text-muted-foreground">
                                                            Manager: {pkg.manager?.name ?? "Unknown"}
                                                            {pkg.categoryName ? ` · ${pkg.categoryName}` : ""}
                                                        </p>
                                                    </div>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        <Badge variant={pkg.isAvailable ? "gold" : "secondary"}>
                                                            {pkg.isAvailable ? "Available" : "Hidden"}
                                                        </Badge>
                                                    </div>
                                                </div>
                                                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{pkg.description}</p>
                                                <p className="mt-2 text-sm font-medium">
                                                    ${pkg.pricePerPerson} / person · Min. {pkg.minGuestCount} guests ·{" "}
                                                    {pkg.menuItems.length} menu item{pkg.menuItems.length === 1 ? "" : "s"}
                                                </p>
                                            </div>
                                        </div>

                                        {isExpanded && (
                                            <div className="flex flex-col gap-3 border-t border-border pt-3 text-sm">
                                                <p className="leading-relaxed text-muted-foreground">{pkg.description}</p>
                                                {pkg.additionalInfo && (
                                                    <p>
                                                        <span className="font-medium">Additional info:</span>{" "}
                                                        <span className="text-muted-foreground">{pkg.additionalInfo}</span>
                                                    </p>
                                                )}
                                                <div>
                                                    <p className="mb-2 font-semibold">Included menu items</p>
                                                    <div className="grid gap-2 sm:grid-cols-2">
                                                        {pkg.menuItems.map((item, idx) => (
                                                            <div
                                                                key={`${item.name}-${idx}`}
                                                                className="flex gap-3 rounded-xl border border-border bg-secondary/30 p-3"
                                                            >
                                                                {item.image && (
                                                                    <Image
                                                                        src={item.image}
                                                                        alt={item.name}
                                                                        width={56}
                                                                        height={56}
                                                                        className="h-14 w-14 shrink-0 rounded-lg object-cover"
                                                                        unoptimized
                                                                    />
                                                                )}
                                                                <div className="min-w-0">
                                                                    <p className="font-medium">{item.name}</p>
                                                                    <p className="text-xs text-primary">{item.foodCategory}</p>
                                                                    <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex flex-wrap gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setExpandedId(isExpanded ? null : pkg._id)}
                                            >
                                                {isExpanded ? "Hide details" : "View details"}
                                            </Button>
                                            <Link href={`/dashboard/admin/packages/${pkg._id}/edit`}>
                                                <Button type="button" variant="outline" size="sm">
                                                    Edit package
                                                </Button>
                                            </Link>
                                            <Button type="button" variant="outline" size="sm" onClick={() => handleToggleAvailability(pkg)}>
                                                {pkg.isAvailable ? "Hide package" : "Make available"}
                                            </Button>
                                            <Button type="button" variant="destructive" size="sm" onClick={() => setDeleting(pkg)}>
                                                Delete
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>

                    {totalPages > 1 && (
                        <div className="flex justify-center gap-2">
                            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                                Previous
                            </Button>
                            <span className="self-center text-sm text-muted-foreground">
                                Page {page} of {totalPages}
                            </span>
                            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                                Next
                            </Button>
                        </div>
                    )}
                </>
            )}

            <ConfirmDialog
                open={deleting !== null}
                onOpenChange={(open) => {
                    if (!open) setDeleting(null);
                }}
                title="Delete this package?"
                description={`"${deleting?.name}" will be permanently removed. Packages referenced by existing bookings cannot be deleted so historical booking snapshots remain intact.`}
                confirmLabel="Delete package"
                isConfirming={isWorking}
                onConfirm={handleDelete}
            />
        </div>
    );
}

export default function AdminPackagesPage() {
    return (
        <Suspense fallback={<LoadingState label="Loading packages..." />}>
            <AdminPackagesContent />
        </Suspense>
    );
}
