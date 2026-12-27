import Link from "next/link";
import { getFeaturedPackages } from "@/lib/api/package";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/layout/section-heading";
import { PackageCard } from "@/components/packages/package-card";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/states/feedback-states";

/** Dynamic homepage featured packages (newest 8 publicly available). */
export async function FeaturedPackages() {
    let packages;
    try {
        packages = await getFeaturedPackages();
    } catch {
        return (
            <section className="py-16 sm:py-24" aria-labelledby="featured-packages">
                <Container className="flex flex-col gap-10">
                    <SectionHeading
                        eyebrow="Featured Packages"
                        title="Featured catering packages"
                        description="Hand-picked packages from authorized CaterPro managers."
                    />
                    <ErrorState
                        title="Featured packages could not be loaded"
                        description="Please check back shortly, or browse all catering services."
                    />
                </Container>
            </section>
        );
    }

    return (
        <section className="py-16 sm:py-24" aria-labelledby="featured-packages">
            <Container className="flex flex-col gap-10">
                <SectionHeading
                    eyebrow="Featured Packages"
                    title="Featured catering packages"
                    description="The latest packages from authorized CaterPro managers."
                />

                {packages.length === 0 ? (
                    <EmptyState
                        title="No packages published yet"
                        description="Our managers are preparing their packages. Check back soon to explore featured catering services."
                        action={
                            <Link href="/packages">
                                <Button variant="outline">Browse Catering Services</Button>
                            </Link>
                        }
                    />
                ) : (
                    <>
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {packages.map((pkg) => (
                                <PackageCard key={pkg._id} pkg={pkg} />
                            ))}
                        </div>
                        <div className="flex justify-center">
                            <Link href="/packages">
                                <Button variant="outline" size="lg">
                                    View All Packages
                                </Button>
                            </Link>
                        </div>
                    </>
                )}
            </Container>
        </section>
    );
}
