"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * Single shared avatar resolution for every role and surface (navbar,
 * profile form, dashboards): render the user's effective image URL when it
 * is a valid http(s) URL that loads; otherwise fall back to initials.
 * A URL that fails to load is remembered per-src so a corrected/new image
 * is attempted again.
 */
export function UserAvatar({
    name,
    image,
    size = 36,
}: {
    name?: string | null;
    image?: string | null;
    size?: number;
}) {
    const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

    const src = (() => {
        if (!image || brokenSrc === image) return null;
        try {
            const url = new URL(image);
            return url.protocol === "http:" || url.protocol === "https:" ? image : null;
        } catch {
            return null;
        }
    })();

    if (src) {
        return (
            <Image
                src={src}
                alt=""
                width={size}
                height={size}
                style={{ width: size, height: size }}
                className="rounded-full object-cover"
                onError={() => setBrokenSrc(image ?? null)}
            />
        );
    }

    const initials = (name ?? "")
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <span
            aria-hidden="true"
            style={{ width: size, height: size }}
            className="flex shrink-0 items-center justify-center rounded-full bg-accent font-heading text-sm font-semibold text-accent-foreground"
        >
            {initials || "?"}
        </span>
    );
}
