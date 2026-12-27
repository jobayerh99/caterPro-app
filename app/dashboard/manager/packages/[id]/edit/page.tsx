"use client";

import { use, useEffect, useState } from "react";
import { getOwnPackage } from "@/lib/api/package";
import type { CateringPackage } from "@/lib/type/package";
import { PackageForm } from "@/components/manager/package-form";
import { ErrorState, LoadingState } from "@/components/states/feedback-states";

export default function EditPackagePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [pkg, setPkg] = useState<CateringPackage | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        getOwnPackage(id)
            .then((data) => {
                if (!cancelled) setPkg(data);
            })
            .catch((err) => {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load package.");
            });
        return () => {
            cancelled = true;
        };
    }, [id]);

    return (
        <div className="flex flex-col gap-5">
            <h2 className="font-heading text-2xl font-semibold">Edit Package</h2>
            {error ? (
                <ErrorState title="Could not load this package" description={error} />
            ) : pkg ? (
                <PackageForm initialPackage={pkg} />
            ) : (
                <LoadingState label="Loading package..." />
            )}
        </div>
    );
}
