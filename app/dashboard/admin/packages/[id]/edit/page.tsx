"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getAdminPackageById, updateAdminPackage } from "@/lib/api/admin";
import type { AdminPackage } from "@/lib/type/admin";
import { PackageForm } from "@/components/manager/package-form";
import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState } from "@/components/states/feedback-states";

export default function AdminEditPackagePage() {
    const { id } = useParams<{ id: string }>();
    const [pkg, setPkg] = useState<AdminPackage | null>(null);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        getAdminPackageById(id)
            .then((data) => {
                if (!cancelled) setPkg(data);
            })
            .catch((err) => {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load package.");
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [id]);

    if (isLoading) return <LoadingState label="Loading package..." />;
    if (error || !pkg) {
        return <ErrorState title="Package unavailable" description={error || "Package not found."} />;
    }

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="font-heading text-2xl font-semibold">Edit Package (Admin Moderation)</h2>
                    <p className="text-sm text-muted-foreground">
                        Manager: {pkg.manager?.name ?? "Unknown"} · Original ownership is preserved.
                    </p>
                </div>
                <Link href="/dashboard/admin/packages">
                    <Button variant="outline" size="sm">
                        Back to packages
                    </Button>
                </Link>
            </div>

            <PackageForm
                initialPackage={pkg}
                onSave={(payload) => updateAdminPackage(pkg._id, payload)}
                redirectTo="/dashboard/admin/packages"
            />
        </div>
    );
}
