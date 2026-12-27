import Image from "next/image";
import Link from "next/link";
import type { PublicPackage } from "@/lib/type/package";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** Shared public package card (homepage featured + /packages grid). */
export function PackageCard({ pkg }: { pkg: PublicPackage }) {
    return (
        <Card className="group flex h-full flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
                {pkg.image ? (
                    <Image
                        src={pkg.image}
                        alt={pkg.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        unoptimized
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                        No image
                    </div>
                )}
                {pkg.categoryName && (
                    <Badge variant="gold" className="absolute top-3 left-3">
                        {pkg.categoryName}
                    </Badge>
                )}
            </div>
            <div className="flex flex-1 flex-col gap-1.5 p-5">
                <h3 className="font-heading text-lg leading-snug font-semibold">{pkg.name}</h3>
                <p className="line-clamp-2 text-sm text-muted-foreground">{pkg.description}</p>
                <p className="text-sm text-muted-foreground">
                    Min. {pkg.minGuestCount} guests
                </p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <p className="text-sm">
                        <span className="font-heading text-lg font-semibold">${pkg.pricePerPerson}</span>{" "}
                        <span className="text-muted-foreground">/ person</span>
                    </p>
                    <Link href={`/packages/${pkg._id}`}>
                        <Button size="sm">View Details</Button>
                    </Link>
                </div>
            </div>
        </Card>
    );
}
