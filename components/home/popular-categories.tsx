import Image from "next/image";
import Link from "next/link";
import { getActiveCategories } from "@/lib/api/category";
import { categoryImageSrc } from "@/lib/category-images";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/layout/section-heading";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState } from "@/components/states/feedback-states";

/** Dynamic homepage categories (active categories only, from the public API). */
export async function PopularCategories() {
    let categories;
    try {
        categories = await getActiveCategories();
    } catch {
        return (
            <section className="bg-secondary/50 py-16 sm:py-24" aria-labelledby="popular-categories">
                <Container className="flex flex-col gap-10">
                    <SectionHeading
                        eyebrow="Categories"
                        title="Popular catering categories"
                        description="Weddings, corporate events, birthdays and more."
                    />
                    <ErrorState
                        title="Categories could not be loaded"
                        description="Please check back shortly, or browse all catering services."
                    />
                </Container>
            </section>
        );
    }

    return (
        <section className="bg-secondary/50 py-16 sm:py-24" aria-labelledby="popular-categories">
            <Container className="flex flex-col gap-10">
                <SectionHeading
                    eyebrow="Categories"
                    title="Popular catering categories"
                    description="Weddings, corporate events, birthdays and more — pick a category to explore matching packages."
                />

                {categories.length === 0 ? (
                    <EmptyState
                        title="No categories yet"
                        description="Categories will appear here once they are added by the CaterPro team."
                    />
                ) : (
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        {categories.map((category) => {
                            const imageSrc = categoryImageSrc(category);
                            return (
                            <Link key={category._id} href={`/packages?category=${category._id}`}>
                                <Card className="group h-full overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md">
                                    <div className="relative aspect-[4/3] overflow-hidden rounded-t-xl bg-secondary">
                                        {imageSrc ? (
                                            <Image
                                                src={imageSrc}
                                                alt={`${category.name} catering`}
                                                fill
                                                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center bg-primary/5 font-heading text-2xl font-semibold text-primary/40">
                                                {category.name.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-4">
                                        <h3 className="font-heading text-base font-semibold sm:text-lg">{category.name}</h3>
                                        {category.description && (
                                            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground sm:text-sm">
                                                {category.description}
                                            </p>
                                        )}
                                    </div>
                                </Card>
                            </Link>
                            );
                        })}
                    </div>
                )}
            </Container>
        </section>
    );
}
