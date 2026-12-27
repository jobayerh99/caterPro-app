"use client";

import { useEffect, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { getTransactionById, getTransactions } from "@/lib/api/admin";
import type { Transaction } from "@/lib/type/admin";
import type { PaymentStatus } from "@/lib/type/booking";
import { PaymentStatusBadge } from "@/components/bookings/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/feedback-states";

const PAGE_SIZE = 20;
const PAYMENT_STATUSES: PaymentStatus[] = ["paid", "pending", "failed", "refunded"];

const selectClassName =
    "flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function AdminTransactionsPage() {
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [paymentStatus, setPaymentStatus] = useState<"" | PaymentStatus>("");
    const [page, setPage] = useState(1);

    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
    const [isLoadingDetail, setIsLoadingDetail] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search.trim()), 400);
        return () => clearTimeout(timer);
    }, [search]);

    async function load() {
        setIsLoading(true);
        setError("");
        try {
            const res = await getTransactions({
                paymentStatus: paymentStatus || undefined,
                search: debouncedSearch || undefined,
                page,
                limit: PAGE_SIZE,
            });
            setTransactions(res.data);
            setTotal(res.pagination.total);
            setTotalPages(res.pagination.totalPages);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load transactions.");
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
                const res = await getTransactions({
                    paymentStatus: paymentStatus || undefined,
                    search: debouncedSearch || undefined,
                    page,
                    limit: PAGE_SIZE,
                });
                if (cancelled) return;
                setTransactions(res.data);
                setTotal(res.pagination.total);
                setTotalPages(res.pagination.totalPages);
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load transactions.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [paymentStatus, debouncedSearch, page]);

    async function handleOpenDetails(tx: Transaction) {
        setSelectedTx(tx);
        setIsLoadingDetail(true);
        try {
            const full = await getTransactionById(tx._id);
            setSelectedTx({ ...tx, ...full });
        } catch {
            // Keep list record visible if detail fetch fails.
        } finally {
            setIsLoadingDetail(false);
        }
    }

    const hasFilters = Boolean(search || paymentStatus);

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="font-heading text-2xl font-semibold">Transactions</h2>
                    <p className="text-sm text-muted-foreground">
                        Read-only ledger of Stripe payment records across all platform bookings.
                    </p>
                </div>
                {hasFilters && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setSearch("");
                            setDebouncedSearch("");
                            setPaymentStatus("");
                            setPage(1);
                        }}
                    >
                        Clear filters
                    </Button>
                )}
            </div>

            <Card>
                <CardContent className="grid gap-3 p-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-tx-search" className="text-sm font-medium">
                            Search IDs
                        </label>
                        <Input
                            id="admin-tx-search"
                            type="search"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Booking ID, customer ID, Stripe session..."
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-tx-status" className="text-sm font-medium">
                            Payment status
                        </label>
                        <select
                            id="admin-tx-status"
                            value={paymentStatus}
                            onChange={(e) => {
                                setPaymentStatus(e.target.value as "" | PaymentStatus);
                                setPage(1);
                            }}
                            className={selectClassName}
                        >
                            <option value="">All statuses</option>
                            {PAYMENT_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>
                </CardContent>
            </Card>

            {error && <ErrorState title="Could not load transactions" description={error} onRetry={load} />}

            <p className="text-sm text-muted-foreground" role="status">
                {isLoading ? "Loading..." : `${total} transaction${total === 1 ? "" : "s"} found`}
            </p>

            {isLoading ? (
                <LoadingState label="Loading transactions..." />
            ) : transactions.length === 0 ? (
                <EmptyState
                    title={hasFilters ? "No transactions match your filters" : "No transactions recorded yet"}
                    description={
                        hasFilters
                            ? "Try adjusting or clearing your filters."
                            : "Payment records will appear here once customers initiate Stripe Checkout on completed bookings."
                    }
                />
            ) : (
                <>
                    {/* Desktop table */}
                    <Card className="hidden md:block">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border bg-secondary/40 text-xs uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">Transaction</th>
                                        <th className="px-4 py-3 font-medium">Booking</th>
                                        <th className="px-4 py-3 font-medium">Customer</th>
                                        <th className="px-4 py-3 font-medium">Manager</th>
                                        <th className="px-4 py-3 font-medium">Amount</th>
                                        <th className="px-4 py-3 font-medium">Method</th>
                                        <th className="px-4 py-3 font-medium">Status</th>
                                        <th className="px-4 py-3 font-medium">Date</th>
                                        <th className="px-4 py-3 text-right font-medium">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {transactions.map((tx) => (
                                        <tr key={tx._id} className="hover:bg-secondary/20">
                                            <td className="px-4 py-3 font-mono text-xs">{tx._id}</td>
                                            <td className="px-4 py-3 font-mono text-xs">{tx.bookingId}</td>
                                            <td className="px-4 py-3">
                                                <p className="font-medium">{tx.customer?.name ?? tx.customerId}</p>
                                                {tx.customer?.email && (
                                                    <p className="text-xs text-muted-foreground">{tx.customer.email}</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">{tx.manager?.name ?? tx.managerId}</td>
                                            <td className="px-4 py-3 font-medium">
                                                ${tx.amount.toLocaleString()} {tx.currency}
                                            </td>
                                            <td className="px-4 py-3">{tx.paymentMethod || "—"}</td>
                                            <td className="px-4 py-3">
                                                <PaymentStatusBadge status={tx.paymentStatus} />
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {new Date(tx.paidAt || tx.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <Button type="button" variant="outline" size="sm" onClick={() => handleOpenDetails(tx)}>
                                                    Details
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                    {/* Mobile cards */}
                    <div className="flex flex-col gap-3 md:hidden">
                        {transactions.map((tx) => (
                            <Card key={tx._id}>
                                <CardContent className="flex flex-col gap-2 p-4 text-sm">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="font-heading text-base font-semibold">
                                                ${tx.amount.toLocaleString()} {tx.currency}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {new Date(tx.paidAt || tx.createdAt).toLocaleDateString()} · {tx.paymentMethod || "—"}
                                            </p>
                                        </div>
                                        <PaymentStatusBadge status={tx.paymentStatus} />
                                    </div>
                                    <p className="truncate font-mono text-xs text-muted-foreground">TX: {tx._id}</p>
                                    <p className="truncate font-mono text-xs text-muted-foreground">Booking: {tx.bookingId}</p>
                                    <p>Customer: {tx.customer?.name ?? tx.customerId}</p>
                                    <p>Manager: {tx.manager?.name ?? tx.managerId}</p>
                                    <Button type="button" variant="outline" size="sm" onClick={() => handleOpenDetails(tx)}>
                                        View details
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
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

            <Dialog.Root
                open={selectedTx !== null}
                onOpenChange={(open) => {
                    if (!open) setSelectedTx(null);
                }}
            >
                <Dialog.Portal>
                    <Dialog.Backdrop className="fixed inset-0 bg-black/50 transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
                    <Dialog.Popup className="fixed top-1/2 left-1/2 w-[min(92vw,34rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-popover p-6 text-popover-foreground shadow-xl transition-all duration-200 outline-none data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
                        <Dialog.Title className="font-heading text-xl font-semibold">Transaction Details</Dialog.Title>
                        <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                            Verified payment record from the platform ledger.
                        </Dialog.Description>
                        {selectedTx && (
                            <dl className="mt-4 grid gap-2 text-sm">
                                <div className="flex justify-between gap-2">
                                    <dt className="text-muted-foreground">Transaction ID</dt>
                                    <dd className="font-mono text-xs">{selectedTx._id}</dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-muted-foreground">Booking ID</dt>
                                    <dd className="font-mono text-xs">{selectedTx.bookingId}</dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-muted-foreground">Customer</dt>
                                    <dd>{selectedTx.customer?.name ?? selectedTx.customerId}</dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-muted-foreground">Catering Manager</dt>
                                    <dd>{selectedTx.manager?.name ?? selectedTx.managerId}</dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-muted-foreground">Amount</dt>
                                    <dd className="font-semibold">
                                        ${selectedTx.amount.toLocaleString()} {selectedTx.currency}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-muted-foreground">Payment status</dt>
                                    <dd>
                                        <PaymentStatusBadge status={selectedTx.paymentStatus} />
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-muted-foreground">Payment method</dt>
                                    <dd>{selectedTx.paymentMethod || "—"}</dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-muted-foreground">Stripe session</dt>
                                    <dd className="truncate font-mono text-xs">{selectedTx.stripeCheckoutSessionId || "—"}</dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-muted-foreground">Stripe payment intent</dt>
                                    <dd className="truncate font-mono text-xs">{selectedTx.stripePaymentIntentId || "—"}</dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-muted-foreground">Payment date</dt>
                                    <dd>{new Date(selectedTx.paidAt || selectedTx.createdAt).toLocaleString()}</dd>
                                </div>
                                {isLoadingDetail && <p className="text-xs text-muted-foreground">Refreshing record...</p>}
                            </dl>
                        )}
                        <div className="mt-6 flex justify-end">
                            <Dialog.Close render={<Button variant="outline" />}>Close</Dialog.Close>
                        </div>
                    </Dialog.Popup>
                </Dialog.Portal>
            </Dialog.Root>
        </div>
    );
}
