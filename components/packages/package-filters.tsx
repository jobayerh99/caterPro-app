import type { Category } from "@/lib/type/category";
import type { PublicPackageQuery } from "@/lib/type/package";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface PackageFiltersProps {
    categories: Category[];
    value: Required<Pick<PublicPackageQuery, never>> & PublicPackageQuery;
    onChange: (next: PublicPackageQuery) => void;
    onClear: () => void;
}

const selectClassName =
    "flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function PackageFilters({ categories, value, onChange, onClear }: PackageFiltersProps) {
    const hasFilters = Boolean(value.search || value.category || value.minPrice || value.maxPrice || value.sort);

    return (
        <form
            role="search"
            aria-label="Search and filter catering packages"
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm lg:flex-row lg:items-end"
            onSubmit={(e) => e.preventDefault()}
        >
            <div className="flex flex-1 flex-col gap-1.5">
                <label htmlFor="filter-search" className="text-sm font-medium">
                    Search by name
                </label>
                <Input
                    id="filter-search"
                    type="search"
                    value={value.search ?? ""}
                    onChange={(e) => onChange({ ...value, search: e.target.value, page: 1 })}
                    placeholder="e.g. Royal Wedding"
                />
            </div>

            <div className="flex w-full flex-col gap-1.5 lg:w-48">
                <label htmlFor="filter-category" className="text-sm font-medium">
                    Category
                </label>
                <select
                    id="filter-category"
                    value={value.category ?? ""}
                    onChange={(e) => onChange({ ...value, category: e.target.value || undefined, page: 1 })}
                    className={selectClassName}
                >
                    <option value="">All Categories</option>
                    {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                            {category.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex gap-2">
                <div className="flex flex-1 flex-col gap-1.5 lg:w-28">
                    <label htmlFor="filter-min" className="text-sm font-medium">
                        Min price
                    </label>
                    <Input
                        id="filter-min"
                        type="number"
                        min="0"
                        step="0.01"
                        value={value.minPrice ?? ""}
                        onChange={(e) =>
                            onChange({ ...value, minPrice: e.target.value === "" ? undefined : Number(e.target.value), page: 1 })
                        }
                        placeholder="0"
                    />
                </div>
                <div className="flex flex-1 flex-col gap-1.5 lg:w-28">
                    <label htmlFor="filter-max" className="text-sm font-medium">
                        Max price
                    </label>
                    <Input
                        id="filter-max"
                        type="number"
                        min="0"
                        step="0.01"
                        value={value.maxPrice ?? ""}
                        onChange={(e) =>
                            onChange({ ...value, maxPrice: e.target.value === "" ? undefined : Number(e.target.value), page: 1 })
                        }
                        placeholder="Any"
                    />
                </div>
            </div>

            <div className="flex w-full flex-col gap-1.5 lg:w-44">
                <label htmlFor="filter-sort" className="text-sm font-medium">
                    Sort by
                </label>
                <select
                    id="filter-sort"
                    value={value.sort ?? "newest"}
                    onChange={(e) => onChange({ ...value, sort: e.target.value as PublicPackageQuery["sort"], page: 1 })}
                    className={selectClassName}
                >
                    <option value="newest">Newest first</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                </select>
            </div>

            {hasFilters && (
                <Button type="button" variant="outline" onClick={onClear}>
                    Clear filters
                </Button>
            )}
        </form>
    );
}
