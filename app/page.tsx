import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LoadingState } from "@/components/states/feedback-states";
import { CateringGallery } from "@/components/home/catering-gallery";
import { FeaturedPackages } from "@/components/home/featured-packages";
import { PopularCategories } from "@/components/home/popular-categories";

/**
 * Public homepage. Featured packages and categories load real backend
 * data (Phase 5, 60s revalidation). No fake packages, ratings, or
 * statistics are shown; testimonials remain omitted until real
 * customer reviews exist.
 */
const STEPS = [
    {
        title: "Explore packages",
        description:
            "Browse catering packages from authorized managers, compare menus and per-person pricing, and find the right fit for your event.",
    },
    {
        title: "Book your event",
        description:
            "Send a booking request with your date, location, and guest count. The manager reviews and confirms your request.",
    },
    {
        title: "Enjoy the service",
        description:
            "Track your event as it moves from preparation to the day itself, all in your CaterPro dashboard.",
    },
    {
        title: "Pay after completion",
        description:
            "No advance payment. You pay the full confirmed amount securely only after your event is successfully completed.",
    },
];

const VALUES = [
    {
        title: "Pay after service",
        description:
            "Payment happens once, after your event is completed — never before, never in parts.",
    },
    {
        title: "Authorized managers",
        description:
            "Catering managers are approved by CaterPro administrators before they can offer packages.",
    },
    {
        title: "Transparent pricing",
        description:
            "Every package shows a fixed price per person and a minimum guest count up front — the amount you confirm is the amount saved on your booking.",
    },
    {
        title: "Secure payments",
        description:
            "Post-event payments are verified server-side through Stripe before any booking is marked paid.",
    },
];

export default function Page() {
    return (
        <main>
            {/* Hero — outdoor event photograph under a Deep Emerald gradient.
                Text, animations, layout and CTAs are unchanged; only the
                backdrop and foreground contrast changed. */}
            <section className="relative isolate overflow-hidden bg-primary">
                <Image
                    src="/images/outdoor.jpg"
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                        background:
                            "linear-gradient(90deg, rgba(18, 60, 53, 0.88), rgba(18, 60, 53, 0.52), rgba(18, 60, 53, 0.72))",
                    }}
                />
                <Container className="relative z-10 flex flex-col items-center gap-6 py-20 text-center sm:py-28">
                    <p className="animate-fade-up text-xs font-semibold tracking-[0.2em] text-accent uppercase">
                        Catering Service Management Platform
                    </p>
                    <h1 className="animate-fade-up max-w-3xl font-heading text-4xl leading-tight font-semibold text-balance text-white sm:text-5xl lg:text-6xl">
                        Exceptional catering,{" "}
                        <span className="text-accent italic">beautifully organized</span>
                    </h1>
                    <p className="animate-fade-up-delayed max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
                        Discover curated catering packages from authorized managers, book your
                        event with total clarity, and pay securely only after your celebration
                        is complete.
                    </p>
                    <div className="animate-fade-up-delayed flex flex-wrap items-center justify-center gap-3">
                        <Link href="/packages">
                            <Button size="lg">Explore Catering Services</Button>
                        </Link>
                        <Link href="/contact">
                            <Button size="lg" variant="outline" className="border-primary/30 bg-background">
                                Become a Catering Partner
                            </Button>
                        </Link>
                    </div>
                </Container>
            </section>

            {/* Featured packages — live backend data (Phase 5) */}
            <Suspense fallback={<LoadingState label="Loading featured packages..." />}>
                <FeaturedPackages />
            </Suspense>

            {/* Popular categories — live backend data (Phase 5) */}
            <Suspense fallback={<LoadingState label="Loading categories..." />}>
                <PopularCategories />
            </Suspense>

            {/* How it works */}
            <section className="py-16 sm:py-24">
                <Container className="flex flex-col gap-10">
                    <SectionHeading
                        eyebrow="How CaterPro Works"
                        title="From first look to final bite"
                    />
                    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {STEPS.map((step, index) => (
                            <li key={step.title}>
                                <Card className="h-full transition-all hover:-translate-y-0.5 hover:shadow-md">
                                    <CardHeader>
                                        <span className="font-heading text-3xl font-semibold text-accent">
                                            {index + 1}
                                        </span>
                                        <CardTitle>{step.title}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <CardDescription className="leading-relaxed">
                                            {step.description}
                                        </CardDescription>
                                    </CardContent>
                                </Card>
                            </li>
                        ))}
                    </ol>
                </Container>
            </section>

            {/* Catering gallery — local event photography with scroll reveal */}
            <CateringGallery />

            {/* Why choose CaterPro */}
            <section className="bg-secondary/50 py-16 sm:py-24">
                <Container className="flex flex-col gap-10">
                    <SectionHeading
                        eyebrow="Why Choose CaterPro"
                        title="Catering with confidence"
                    />
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {VALUES.map((value) => (
                            <Card key={value.title} className="h-full transition-all hover:-translate-y-0.5 hover:shadow-md">
                                <CardHeader>
                                    <CardTitle className="text-lg">{value.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="leading-relaxed">
                                        {value.description}
                                    </CardDescription>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </Container>
            </section>

            {/* Testimonials intentionally omitted until real customer reviews exist (Phase 7+) */}

            {/* Partner CTA */}
            <section className="py-16 sm:py-24">
                <Container>
                    <div className="flex flex-col items-center gap-5 rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12">
                        <h2 className="max-w-2xl font-heading text-3xl font-semibold text-balance sm:text-4xl">
                            Ready to serve unforgettable events?
                        </h2>
                        <p className="max-w-xl text-sm leading-relaxed opacity-80 sm:text-base">
                            Catering managers are welcomed onto CaterPro through an administrator
                            approval process, so customers always book with confidence. Talk to us
                            about joining as a partner.
                        </p>
                        <Link href="/contact">
                            <Button size="lg" variant="secondary">
                                Become a Catering Partner
                            </Button>
                        </Link>
                    </div>
                </Container>
            </section>
        </main>
    );
}
