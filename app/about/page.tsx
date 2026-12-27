import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/layout/section-heading";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const ROLES = [
    {
        title: "For Customers",
        description:
            "Explore catering packages, book with clear per-person pricing, track your event from preparation to completion, and pay securely after the service — then review your experience.",
    },
    {
        title: "For Catering Managers",
        description:
            "Authorized managers publish packages with their own menus, review booking requests, and guide each event through preparation, delivery, and completion.",
    },
    {
        title: "For Administrators",
        description:
            "The CaterPro team approves managers, curates categories and package visibility, and oversees bookings and transactions across the platform.",
    },
];

export default function AboutPage() {
    return (
        <main className="py-16 sm:py-20">
            <Container className="flex flex-col gap-12">
                <SectionHeading
                    eyebrow="About Us"
                    title="Catering, organized beautifully"
                    description="CaterPro is a catering service management platform that brings customers and authorized catering managers together in one transparent, reliable place."
                />

                <div className="flex flex-col gap-4">
                    <h2 className="font-heading text-2xl font-semibold">How CaterPro works</h2>
                    <p className="max-w-3xl leading-relaxed text-muted-foreground">
                        Every package on CaterPro is created by an administrator-authorized
                        catering manager and carries a fixed price per person, a minimum guest
                        count, and its own included menu. When a customer books, the total is
                        calculated from the package price and saved on the booking, so later
                        price changes never rewrite history. Events move step by step —
                        confirmed, preparation, in progress, completed — and customers pay the
                        full amount only after the event is successfully delivered.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {ROLES.map((role) => (
                        <Card key={role.title} className="h-full transition-shadow hover:shadow-md">
                            <CardHeader>
                                <CardTitle className="text-lg">{role.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <CardDescription className="leading-relaxed">{role.description}</CardDescription>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </Container>
        </main>
    );
}
