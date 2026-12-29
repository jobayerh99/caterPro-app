"use client";

import { useState } from "react";
import Image from "next/image";

import { categoryImageSrc } from "@/lib/category-images";

const NEUTRAL_FALLBACK = "/images/categories/wedding-catering.jpg";
const LOCAL_HOSTS = new Set(["cater-pro-app.vercel.app", "localhost"]);

/**
 * Shared package image with a deterministic fallback chain:
 *   1. the package's own image (uploaded photos always win),
 *   2. the matching local category cover image,
 *   3. a neutral local default.
 * Absolute URLs pointing at this app's own origin are rewritten to local
 * paths so Next.js optimization applies; known ImgBB URLs are optimized
 * via the remote allowlist; any other absolute URL renders unoptimized.
 * The parent reserves the aspect-ratio box, so there is no layout shift,
 * and advancing the chain on error prevents broken/empty areas.
 */
export function PackageImage({
    src,
    alt,
    categoryName,
    categorySlug,
    sizes,
    priority = false,
    className = "object-cover",
}: {
    src?: string | null;
    alt: string;
    categoryName?: string | null;
    categorySlug?: string | null;
    sizes?: string;
    priority?: boolean;
    className?: string;
}) {
    const chain = getImageChain(src, categoryName, categorySlug);
    const [failedCount, setFailedCount] = useState(0);
    const current = chain[Math.min(failedCount, chain.length - 1)];

    return (
        <Image
            src={current.src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority && failedCount === 0}
            unoptimized={!current.optimized}
            className={className}
            onError={() => setFailedCount((n) => n + 1)}
        />
    );
}

function getImageChain(
    src: string | null | undefined,
    categoryName?: string | null,
    categorySlug?: string | null
): { src: string; optimized: boolean }[] {
    const chain: { src: string; optimized: boolean }[] = [];

    if (src) {
        const resolved = resolvePackageSrc(src);
        if (resolved) chain.push(resolved);
    }

    const categoryFallback = categoryImageSrc({
        name: categoryName || "",
        slug: categorySlug || undefined,
        image: "",
    });
    if (categoryFallback) chain.push({ src: categoryFallback, optimized: true });

    chain.push({ src: NEUTRAL_FALLBACK, optimized: true });
    return chain;
}

function resolvePackageSrc(src: string): { src: string; optimized: boolean } | null {
    if (src.startsWith("/")) return { src, optimized: true };
    try {
        const url = new URL(src);
        if (url.protocol !== "http:" && url.protocol !== "https:") return null;
        // Own-origin absolute URLs (e.g. production asset URLs stored in DB)
        // become same-origin local paths so optimization applies anywhere.
        if (LOCAL_HOSTS.has(url.hostname) && url.pathname.startsWith("/images/")) {
            return { src: url.pathname, optimized: true };
        }
        // ImgBB is allowlisted in next.config.ts; anything else stays raw.
        return { src, optimized: url.hostname.endsWith("ibb.co") };
    } catch {
        return null;
    }
}
