"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getActiveCategories } from "@/lib/api/category";
import { getPublicPackages } from "@/lib/api/package";
import type { Category } from "@/lib/type/category";
import type { PublicPackage, PublicPackageQuery } from "@/lib/type/package";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/layout/section-heading";
import { PackageCard } from "@/components/packages/package-card";
import { PackageFilters } from "@/components/packages/package-filters";
import { Pagination } from "@/components/packages/pagination";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/feedback-states";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 9;

function queryFromParams(params: URLSearchParams): PublicPackageQuery {
    const query: PublicPackageQuery = { page: Number(params.get("page")) || 1, limit: PAGE_SIZE };
    const search = params.get("search");
    if (search) query.search = search;
    const category = params.get("category");
    if (category) query.category = category;
    const minPrice = params.get("minPrice");
    if (minPrice !== null && minPrice !== "") query.minPrice = Number(minPrice);
    const maxPrice = params.get("maxPrice");
    if (maxPrice !== null && maxPrice !== "") query.maxPrice = Number(maxPrice);
    const sort = params.get("sort");
    if (sort === "price-asc" || sort === "price-desc" || sort === "newest") query.sort = sort;
    return query;
}

function paramsFromQuery(query: PublicPackageQuery) {
    const params = new URLSearchParams();
    if (query.search) params.set("search", query.search);
    if (query.category) params.set("category", query.category);
    if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
    if (query.maxPrice !== undefined) params.set("maxPrice", String(query.maxPrice));
    if (query.sort && query.sort !== "newest") params.set("sort", query.sort);
    if (query.page && query.page > 1) params.set("page", String(query.page));
    return params;
}

function PackagesContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [query, setQuery] = useState<PublicPackageQuery>(() => queryFromParams(searchParams));
    const [categories, setCategories] = useState<Category[]>([]);
    const [packages, setPackages] = useState<PublicPackage[]>([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Fetch categories once for the filter dropdown.
    useEffect(() => {
        let cancelled = false;
        getActiveCategories()
            .then((data) => {
                if (!cancelled) setCategories(data);
            })
            .catch(() => {
                if (!cancelled) setCategories([]);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    // Fetch packages from the backend whenever filters/page change.
    // Search text is debounced so typing does not spam the API.
    useEffect(() => {
        let cancelled = false;
        const delay = query.search ? 400 : 0;
        if (debounceRef.current) clearTimeout(debounceRef.current);

        debounceRef.current = setTimeout(async () => {
            setIsLoading(true);
            setError("");
            try {
                const result = await getPublicPackages(query, 0);
                if (cancelled) return;
                setPackages(result.data);
                setTotal(result.pagination.total);
                setTotalPages(result.pagination.totalPages);
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load packages.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        }, delay);

        return () => {
            cancelled = true;
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [query]);

    const updateQuery = useCallback(
        (next: PublicPackageQuery) => {
            setQuery(next);
            const params = paramsFromQuery(next);
            const suffix = params.toString() ? `?${params.toString()}` : "";
            router.replace(`/packages${suffix}`, { scroll: false });
        },
        [router]
    );

    const clearFilters = useCallback(() => {
        updateQuery({ page: 1, limit: PAGE_SIZE });
    }, [updateQuery]);

    const hrefForPage = useCallback(
        (page: number) => {
            const params = paramsFromQuery({ ...query, page });
            return `/packages?${params.toString()}`;
        },
        [query]
    );

    return (
        <main className="py-16 sm:py-20">
            <Container className="flex flex-col gap-8">
                <SectionHeading
                    eyebrow="Catering Services"
                    title="Catering packages"
                    description="Explore packages from authorized CaterPro managers. Search, filter by category and price, and sort — all powered by live backend queries."
                />

                <PackageFilters
                    categories={categories}
                    value={query}
                    onChange={updateQuery}
                    onClear={clearFilters}
                />

                <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
                    {isLoading ? "Searching packages..." : `${total} package${total === 1 ? "" : "s"} found`}
                </p>

                {error ? (
                    <ErrorState
                        title="Could not load packages"
                        description={error}
                        onRetry={() => setQuery({ ...query })}
                    />
                ) : isLoading ? (
                    <LoadingState label="Loading packages..." />
                ) : packages.length === 0 ? (
                    <EmptyState
                        title="No packages match your filters"
                        description="Try a different search term, category, or price range — or clear the filters to see everything."
                        action={
                            <Button type="button" variant="outline" onClick={clearFilters}>
                                Clear filters
                            </Button>
                        }
                    />
                ) : (
                    <>
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {packages.map((pkg) => (
                                <PackageCard key={pkg._id} pkg={pkg} />
                            ))}
                        </div>
                        <Pagination page={query.page ?? 1} totalPages={totalPages} hrefForPage={hrefForPage} />
                    </>
                )}
            </Container>
        </main>
    );
}

export default function PackagesPage() {
    return (
        <Suspense fallback={<LoadingState label="Loading packages..." />}>
            <PackagesContent />
        </Suspense>
    );
}
