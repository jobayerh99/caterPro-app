import Link from "next/link";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { EmptyState } from "@/components/states/feedback-states";

/**
 * Public homepage (Phase 3 static structure).
 * Featured packages/categories/testimonials are intentionally empty-state
 * layouts here — real data integrates in Phase 5. No fake packages,
 * ratings, statistics, or photography are fabricated; suitable event
 * photography assets still need to be supplied (see AGENT.md §18).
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
            {/* Hero */}
            <section className="bg-secondary/50">
                <Container className="flex flex-col items-center gap-6 py-20 text-center sm:py-28">
                    <p className="animate-fade-up text-xs font-semibold tracking-[0.2em] text-accent-foreground uppercase">
                        Catering Service Management Platform
                    </p>
                    <h1 className="animate-fade-up max-w-3xl font-heading text-4xl leading-tight font-semibold text-balance sm:text-5xl lg:text-6xl">
                        Exceptional catering,{" "}
                        <span className="text-primary italic">beautifully organized</span>
                    </h1>
                    <p className="animate-fade-up-delayed max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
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

            {/* Featured packages — dynamic data arrives in Phase 5 */}
            <section className="py-16 sm:py-24" aria-labelledby="featured-packages">
                <Container className="flex flex-col gap-10">
                    <SectionHeading
                        eyebrow="Featured Packages"
                        title="Featured catering packages"
                        description="Hand-picked packages from authorized CaterPro managers will appear here."
                    />
                    <EmptyState
                        title="Packages are on their way"
                        description="Our managers are preparing their packages. Check back soon to explore featured catering services."
                        action={
                            <Link href="/packages">
                                <Button variant="outline">Browse Catering Services</Button>
                            </Link>
                        }
                    />
                </Container>
            </section>

            {/* Popular categories — dynamic data arrives in Phase 5 */}
            <section className="bg-secondary/50 py-16 sm:py-24" aria-labelledby="popular-categories">
                <Container className="flex flex-col gap-10">
                    <SectionHeading
                        eyebrow="Categories"
                        title="Popular catering categories"
                        description="Weddings, corporate events, birthdays and more — categories will be listed here once managers publish their packages."
                    />
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-hidden="true">
                        {["Category", "Category", "Category", "Category"].map((label, index) => (
                            <div
                                key={index}
                                className="flex aspect-[4/3] items-center justify-center rounded-2xl border border-dashed border-border bg-card text-sm text-muted-foreground"
                            >
                                {label}
                            </div>
                        ))}
                    </div>
                </Container>
            </section>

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
