import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPackageById } from "@/lib/api/package";
import { getSession } from "@/lib/core/server";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/states/feedback-states";

/** Server-rendered public package details with 60s revalidation. */
export default async function PackageDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    let pkg;
    try {
        pkg = await getPackageById(id);
    } catch (err) {
        // Backend returns 404 for invalid/missing/unavailable packages.
        const message = err instanceof Error ? err.message : "";
        if (/not found/i.test(message) || /404/.test(message)) notFound();
        return (
            <main className="py-16">
                <Container>
                    <ErrorState
                        title="Could not load this package"
                        description="This package could not be loaded right now. Please try again later."
                    />
                </Container>
            </main>
        );
    }

    const session = await getSession();
    const role = session?.user?.role;
    const callbackURL = encodeURIComponent(`/packages/${id}`);

    return (
        <main className="py-12 sm:py-16">
            <Container className="flex flex-col gap-8">
                <Link href="/packages" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                    ← Back to all packages
                </Link>

                <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        {pkg.categoryName && <Badge variant="gold">{pkg.categoryName}</Badge>}
                        <Badge variant="secondary">Min. {pkg.minGuestCount} guests</Badge>
                    </div>
                    <h1 className="font-heading text-4xl font-semibold text-balance sm:text-5xl">{pkg.name}</h1>
                    <p className="max-w-3xl leading-relaxed text-muted-foreground">{pkg.description}</p>
                </div>

                {pkg.image && (
                    <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-secondary">
                        <Image src={pkg.image} alt={pkg.name} fill className="object-cover" unoptimized priority />
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                    <div className="flex flex-col gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Included menu</CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-5">
                                {pkg.menuItems.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">No menu items listed for this package.</p>
                                ) : (
                                    pkg.menuItems.map((item, index) => (
                                        <div key={index} className="flex gap-4">
                                            {item.image && (
                                                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-secondary">
                                                    <Image src={item.image} alt={item.name} fill className="object-cover" unoptimized />
                                                </div>
                                            )}
                                            <div className="flex flex-col gap-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="font-semibold">{item.name}</h3>
                                                    <Badge variant="outline">{item.foodCategory}</Badge>
                                                </div>
                                                <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>

                        {pkg.additionalInfo && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Additional information</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{pkg.additionalInfo}</p>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    <aside className="flex flex-col gap-4">
                        <Card className="sticky top-24">
                            <CardContent className="flex flex-col gap-4 p-6">
                                <div>
                                    <p className="font-heading text-3xl font-semibold">
                                        ${pkg.pricePerPerson}
                                        <span className="text-base font-normal text-muted-foreground"> / person</span>
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Minimum {pkg.minGuestCount} guests
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 border-t border-border pt-4">
                                    {pkg.manager.image ? (
                                        <Image
                                            src={pkg.manager.image}
                                            alt=""
                                            width={40}
                                            height={40}
                                            className="h-10 w-10 rounded-full object-cover"
                                            unoptimized
                                        />
                                    ) : (
                                        <span
                                            aria-hidden="true"
                                            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-heading font-semibold text-accent-foreground"
                                        >
                                            {pkg.manager.name?.[0] ?? "C"}
                                        </span>
                                    )}
                                    <div>
                                        <p className="text-sm font-semibold">{pkg.manager.name}</p>
                                        <p className="text-xs text-muted-foreground">Catering Manager</p>
                                    </div>
                                </div>

                                {/* Booking arrives in Phase 6 — no fake booking is created here. */}
                                {!session?.user ? (
                                    <Link href={`/sign-in?callbackURL=${callbackURL}`}>
                                        <Button className="w-full" size="lg">
                                            Book This Package
                                        </Button>
                                    </Link>
                                ) : role === "customer" || !role ? (
                                    <div className="flex flex-col gap-2">
                                        <Button disabled size="lg" className="w-full">
                                            Book This Package
                                        </Button>
                                        <p className="text-center text-xs text-muted-foreground">
                                            Booking opens in the next phase — you are signed in and ready.
                                        </p>
                                    </div>
                                ) : (
                                    <p className="text-center text-sm text-muted-foreground">
                                        Booking is available to customer accounts.
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </aside>
                </div>
            </Container>
        </main>
    );
}
