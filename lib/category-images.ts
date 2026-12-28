import type { Category } from "@/lib/type/category";

/**
 * Local cover images for the system default categories, keyed by stable
 * category slug (never array position). A category's own DB `image` always
 * takes precedence; this mapping is the fallback for categories stored
 * without one. Unknown categories resolve to null and the UI shows its
 * existing initials fallback.
 */
const CATEGORY_IMAGE_BY_SLUG: Record<string, string> = {
    "wedding-catering": "/images/categories/wedding-catering.jpg",
    "corporate-catering": "/images/categories/corporate-catering.jpg",
    "birthday-catering": "/images/categories/birthday-catering.avif",
    "anniversary-catering": "/images/categories/anniversary-catering.jpg",
    "engagement-catering": "/images/categories/engagement-catering.jpg",
    "family-gathering": "/images/categories/family-gathering.jpg",
    "outdoor-picnic-catering": "/images/categories/outdoor-picnic-catering.jpg",
    "cultural-festival-catering": "/images/categories/cultural-festival-catering.jpg",
};

function slugify(name: string): string {
    return name
        .toLowerCase()
        .replace(/&/g, " ")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
}

export function categoryImageSrc(category: Pick<Category, "name" | "image"> & { slug?: string }): string | null {
    if (category.image) return category.image;
    const slug = category.slug || slugify(category.name);
    return CATEGORY_IMAGE_BY_SLUG[slug] ?? null;
}
