import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/layout/section-heading";
import { EmptyState } from "@/components/states/feedback-states";

/**
 * Public package discovery shell (Phase 3 layout only).
 * Search, filtering, sorting, pagination, and live package data are
 * implemented in Phase 5 — no packages are fabricated here.
 */
export default function PackagesPage() {
    return (
        <main className="py-16 sm:py-20">
            <Container className="flex flex-col gap-10">
                <SectionHeading
                    eyebrow="Catering Services"
                    title="Catering packages"
                    description="Explore packages from authorized CaterPro managers. Live listings, search, and filters arrive with the package catalog."
                />
                <EmptyState
                    title="No packages published yet"
                    description="Catering managers are preparing their packages. Please check back soon."
                />
            </Container>
        </main>
    );
}
