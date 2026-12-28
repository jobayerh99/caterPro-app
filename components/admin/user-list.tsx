"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
    getAdminBookings,
    getAdminPackages,
    getAdminUsers,
    updateUserRole,
    updateUserStatus,
} from "@/lib/api/admin";
import type { AdminBooking, AdminPackage } from "@/lib/type/admin";
import type { UserProfile, UserRole } from "@/lib/type/user";
import { BookingStatusBadge } from "@/components/bookings/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "sonner";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/feedback-states";

type PendingAction =
    | { kind: "role"; user: UserProfile; role: UserRole }
    | { kind: "status"; user: UserProfile; isActive: boolean };

interface UserActivity {
    loading: boolean;
    error?: string;
    packages?: AdminPackage[];
    packageTotal?: number;
    bookings?: AdminBooking[];
    bookingTotal?: number;
}

const PAGE_SIZE = 20;

const selectClassName =
    "flex h-10 rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Shared admin user listing (managers / customers) with search, status filter, activity & paging. */
export function UserList({ role, title }: { role: "manager" | "customer"; title: string }) {
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<"" | "active" | "inactive">("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [activityByUser, setActivityByUser] = useState<Record<string, UserActivity>>({});
    const [pending, setPending] = useState<PendingAction | null>(null);
    const [isWorking, setIsWorking] = useState(false);

    // Inline customer-to-manager authorization panel (Managers page).
    const [showAuthorize, setShowAuthorize] = useState(false);
    const [candidateSearch, setCandidateSearch] = useState("");
    const [debouncedCandidateSearch, setDebouncedCandidateSearch] = useState("");
    const [candidates, setCandidates] = useState<UserProfile[]>([]);
    const [loadingCandidates, setLoadingCandidates] = useState(false);

    const isManagerList = role === "manager";

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search.trim()), 400);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedCandidateSearch(candidateSearch.trim()), 350);
        return () => clearTimeout(timer);
    }, [candidateSearch]);

    async function load() {
        setIsLoading(true);
        setError("");
        try {
            const result = await getAdminUsers({
                role,
                search: debouncedSearch || undefined,
                status: statusFilter || undefined,
                page,
                limit: PAGE_SIZE,
            });
            setUsers(result.data);
            setTotal(result.pagination.total);
            setTotalPages(result.pagination.totalPages);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load users.");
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
                const result = await getAdminUsers({
                    role,
                    search: debouncedSearch || undefined,
                    status: statusFilter || undefined,
                    page,
                    limit: PAGE_SIZE,
                });
                if (cancelled) return;
                setUsers(result.data);
                setTotal(result.pagination.total);
                setTotalPages(result.pagination.totalPages);
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load users.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [role, debouncedSearch, statusFilter, page]);

    useEffect(() => {
        if (!isManagerList || !showAuthorize) return;
        let cancelled = false;
        (async () => {
            setLoadingCandidates(true);
            try {
                const result = await getAdminUsers({
                    role: "customer",
                    status: "active",
                    search: debouncedCandidateSearch || undefined,
                    page: 1,
                    limit: 8,
                });
                if (!cancelled) setCandidates(result.data);
            } catch {
                if (!cancelled) setCandidates([]);
            } finally {
                if (!cancelled) setLoadingCandidates(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [isManagerList, showAuthorize, debouncedCandidateSearch]);

    async function handleToggleDetails(user: UserProfile) {
        if (expandedId === user._id) {
            setExpandedId(null);
            return;
        }
        setExpandedId(user._id);
        if (activityByUser[user._id]) return;

        setActivityByUser((prev) => ({ ...prev, [user._id]: { loading: true } }));
        try {
            if (isManagerList) {
                const [pkgRes, bookingRes] = await Promise.all([
                    getAdminPackages({ manager: user._id, limit: 5 }),
                    getAdminBookings({ manager: user._id, limit: 5 }),
                ]);
                setActivityByUser((prev) => ({
                    ...prev,
                    [user._id]: {
                        loading: false,
                        packages: pkgRes.data,
                        packageTotal: pkgRes.pagination.total,
                        bookings: bookingRes.data,
                        bookingTotal: bookingRes.pagination.total,
                    },
                }));
            } else {
                const bookingRes = await getAdminBookings({ customer: user._id, limit: 5 });
                setActivityByUser((prev) => ({
                    ...prev,
                    [user._id]: {
                        loading: false,
                        bookings: bookingRes.data,
                        bookingTotal: bookingRes.pagination.total,
                    },
                }));
            }
        } catch (err) {
            setActivityByUser((prev) => ({
                ...prev,
                [user._id]: {
                    loading: false,
                    error: err instanceof Error ? err.message : "Failed to load activity.",
                },
            }));
        }
    }

    async function handleConfirm() {
        if (!pending) return;
        setIsWorking(true);
        setError("");
        try {
            if (pending.kind === "role") {
                await updateUserRole(pending.user._id, pending.role);
                setNotice(`${pending.user.name} is now a ${pending.role}.`);
                toast.success(`${pending.user.name} is now a ${pending.role}`);
                if (showAuthorize && pending.role === "manager") {
                    setCandidates((items) => items.filter((item) => item._id !== pending.user._id));
                }
            } else {
                await updateUserStatus(pending.user._id, pending.isActive);
                setNotice(pending.isActive ? `${pending.user.name} was activated.` : `${pending.user.name} was deactivated.`);
                toast.success(pending.isActive ? "Account activated" : "Account deactivated");
            }
            setPending(null);
            await load();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Action failed. Please try again.";
            setError(message);
            toast.error("Action failed", { description: message });
            setPending(null);
        } finally {
            setIsWorking(false);
        }
    }

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h2 className="font-heading text-2xl font-semibold">{title}</h2>
                </div>
                <div className="flex flex-wrap items-end gap-3">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="user-search" className="text-sm font-medium">
                            Search name or email
                        </label>
                        <Input
                            id="user-search"
                            type="search"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Search..."
                            className="sm:w-60"
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="user-status" className="text-sm font-medium">
                            Account status
                        </label>
                        <select
                            id="user-status"
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value as "" | "active" | "inactive");
                                setPage(1);
                            }}
                            className={selectClassName}
                        >
                            <option value="">All statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    {isManagerList && (
                        <Button type="button" onClick={() => setShowAuthorize((open) => !open)}>
                            {showAuthorize ? "Close authorization" : "Authorize Manager"}
                        </Button>
                    )}
                </div>
            </div>

            {isManagerList && showAuthorize && (
                <Card>
                    <CardContent className="flex flex-col gap-4 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h3 className="font-heading text-lg font-semibold">Authorize an existing Customer as Manager</h3>
                                <p className="text-sm text-muted-foreground">
                                    Select a registered customer account to grant Catering Manager permissions.
                                </p>
                            </div>
                            <Input
                                type="search"
                                value={candidateSearch}
                                onChange={(e) => setCandidateSearch(e.target.value)}
                                placeholder="Find customer by name or email..."
                                aria-label="Find customer to authorize"
                                className="sm:w-64"
                            />
                        </div>
                        {loadingCandidates ? (
                            <LoadingState label="Searching customer accounts..." />
                        ) : candidates.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No matching active customer accounts found.</p>
                        ) : (
                            <div className="grid gap-2 sm:grid-cols-2">
                                {candidates.map((candidate) => (
                                    <div
                                        key={candidate._id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/30 px-3 py-2.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">{candidate.name}</p>
                                            <p className="truncate text-xs text-muted-foreground">{candidate.email}</p>
                                        </div>
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() => setPending({ kind: "role", user: candidate, role: "manager" })}
                                        >
                                            Authorize
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {notice && (
                <p role="status" className="rounded-lg bg-secondary px-4 py-3 text-sm font-medium">
                    {notice}
                </p>
            )}
            {error && (
                <ErrorState title="Could not complete request" description={error} onRetry={load} />
            )}

            <p className="text-sm text-muted-foreground" role="status">
                {isLoading ? "Loading..." : `${total} ${isManagerList ? "manager" : "customer"}${total === 1 ? "" : "s"} found`}
            </p>

            {isLoading ? (
                <LoadingState label="Loading users..." />
            ) : users.length === 0 ? (
                <EmptyState
                    title={debouncedSearch || statusFilter ? "No users match your filters" : `No ${isManagerList ? "managers" : "customers"} yet`}
                    description={
                        debouncedSearch || statusFilter
                            ? "Try adjusting the search or status filter."
                            : isManagerList
                              ? "Use Authorize Manager above to promote a registered customer."
                              : "Registered customers will appear here."
                    }
                />
            ) : (
                <>
                    <div className="flex flex-col gap-3">
                        {users.map((user) => {
                            const activity = activityByUser[user._id];
                            return (
                                <Card key={user._id}>
                                    <CardContent className="flex flex-col gap-3 p-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div>
                                                <p className="font-heading text-lg font-semibold">{user.name}</p>
                                                <p className="text-sm text-muted-foreground">{user.email}</p>
                                            </div>
                                            <div className="flex gap-1.5">
                                                <Badge variant="gold">{user.role}</Badge>
                                                <Badge variant={user.isActive ? "default" : "secondary"}>
                                                    {user.isActive ? "Active" : "Inactive"}
                                                </Badge>
                                            </div>
                                        </div>

                                        {expandedId === user._id && (
                                            <div className="flex flex-col gap-4 border-t border-border pt-3 text-sm">
                                                <dl className="grid gap-1 sm:grid-cols-2">
                                                    <p><span className="text-muted-foreground">Phone:</span> {user.phoneNumber || "—"}</p>
                                                    <p><span className="text-muted-foreground">Address:</span> {user.address || "—"}</p>
                                                    {isManagerList && (
                                                        <>
                                                            <p><span className="text-muted-foreground">Business:</span> {user.businessName || "—"}</p>
                                                            <p><span className="text-muted-foreground">Business address:</span> {user.businessAddress || "—"}</p>
                                                        </>
                                                    )}
                                                    <p>
                                                        <span className="text-muted-foreground">Member since:</span>{" "}
                                                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
                                                    </p>
                                                </dl>

                                                {activity?.loading ? (
                                                    <p className="text-muted-foreground">Loading activity...</p>
                                                ) : activity?.error ? (
                                                    <p className="text-destructive">{activity.error}</p>
                                                ) : activity ? (
                                                    <div className="grid gap-4 sm:grid-cols-2">
                                                        {isManagerList && (
                                                            <div className="rounded-xl border border-border bg-secondary/30 p-3">
                                                                <div className="mb-2 flex items-center justify-between gap-2">
                                                                    <p className="font-semibold">
                                                                        Packages ({activity.packageTotal ?? 0})
                                                                    </p>
                                                                    <Link
                                                                        href={`/dashboard/admin/packages?manager=${user._id}`}
                                                                        className="text-xs font-medium text-primary underline underline-offset-4"
                                                                    >
                                                                        View all
                                                                    </Link>
                                                                </div>
                                                                {activity.packages?.length ? (
                                                                    <ul className="flex flex-col gap-1.5 text-xs">
                                                                        {activity.packages.map((pkg) => (
                                                                            <li key={pkg._id} className="flex items-center justify-between gap-2">
                                                                                <span className="truncate font-medium">{pkg.name}</span>
                                                                                <span className="shrink-0 text-muted-foreground">${pkg.pricePerPerson}/guest</span>
                                                                            </li>
                                                                        ))}
                                                                    </ul>
                                                                ) : (
                                                                    <p className="text-xs text-muted-foreground">No packages yet.</p>
                                                                )}
                                                            </div>
                                                        )}

                                                        <div className="rounded-xl border border-border bg-secondary/30 p-3">
                                                            <div className="mb-2 flex items-center justify-between gap-2">
                                                                <p className="font-semibold">
                                                                    Bookings ({activity.bookingTotal ?? 0})
                                                                </p>
                                                                <Link
                                                                    href={`/dashboard/admin/bookings?${isManagerList ? "manager" : "customer"}=${user._id}`}
                                                                    className="text-xs font-medium text-primary underline underline-offset-4"
                                                                >
                                                                    View all
                                                                </Link>
                                                            </div>
                                                            {activity.bookings?.length ? (
                                                                <ul className="flex flex-col gap-1.5 text-xs">
                                                                    {activity.bookings.map((booking) => (
                                                                        <li key={booking._id} className="flex items-center justify-between gap-2">
                                                                            <span className="truncate font-medium">
                                                                                {booking.packageSnapshot.name} ({new Date(booking.eventDate).toLocaleDateString()})
                                                                            </span>
                                                                            <BookingStatusBadge status={booking.status} />
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            ) : (
                                                                <p className="text-xs text-muted-foreground">No bookings yet.</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : null}
                                            </div>
                                        )}

                                        <div className="flex flex-wrap gap-2">
                                            <Button type="button" variant="outline" size="sm" onClick={() => handleToggleDetails(user)}>
                                                {expandedId === user._id ? "Hide details" : "View details"}
                                            </Button>

                                            {isManagerList ? (
                                                <>
                                                    {user.isActive ? (
                                                        <Button type="button" variant="outline" size="sm" onClick={() => setPending({ kind: "status", user, isActive: false })}>
                                                            Deactivate
                                                        </Button>
                                                    ) : (
                                                        <Button type="button" size="sm" onClick={() => setPending({ kind: "status", user, isActive: true })}>
                                                            Activate
                                                        </Button>
                                                    )}
                                                    <Button type="button" variant="destructive" size="sm" onClick={() => setPending({ kind: "role", user, role: "customer" })}>
                                                        Demote to Customer
                                                    </Button>
                                                </>
                                            ) : (
                                                <>
                                                    <Button type="button" size="sm" onClick={() => setPending({ kind: "role", user, role: "manager" })}>
                                                        Promote to Manager
                                                    </Button>
                                                    <Button type="button" variant="outline" size="sm" onClick={() => setPending({ kind: "role", user, role: "admin" })}>
                                                        Promote to Admin
                                                    </Button>
                                                    {user.isActive ? (
                                                        <Button type="button" variant="ghost" size="sm" onClick={() => setPending({ kind: "status", user, isActive: false })}>
                                                            Deactivate
                                                        </Button>
                                                    ) : (
                                                        <Button type="button" variant="ghost" size="sm" onClick={() => setPending({ kind: "status", user, isActive: true })}>
                                                            Activate
                                                        </Button>
                                                    )}
                                                </>
                                            )}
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
                open={pending !== null}
                onOpenChange={(open) => {
                    if (!open) setPending(null);
                }}
                title={
                    pending?.kind === "role"
                        ? `Change role to ${pending.role}?`
                        : pending?.isActive
                          ? "Activate this account?"
                          : "Deactivate this account?"
                }
                description={
                    pending?.kind === "role"
                        ? `${pending.user.name} (${pending.user.email}) will become a ${pending.role}.`
                        : pending?.isActive
                          ? `${pending.user.name} will be able to sign in and use the platform again.`
                          : `${pending?.user.name ?? "This user"} will be blocked from protected operations until reactivated.`
                }
                confirmLabel={pending?.kind === "role" ? "Confirm role change" : pending?.isActive ? "Activate" : "Deactivate"}
                isConfirming={isWorking}
                onConfirm={handleConfirm}
            />
        </div>
    );
}
