import Link from "next/link";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/layout/section-heading";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/**
 * Contact page (Phase 3). No company address, phone, email, or social
 * accounts exist in the project yet, so none are invented here, and no
 * message form is offered until a real contact backend exists.
 */
export default function ContactPage() {
    return (
        <main className="py-16 sm:py-20">
            <Container className="flex flex-col gap-12">
                <SectionHeading
                    eyebrow="Contact Us"
                    title="We would love to hear from you"
                    description="Questions about booking, becoming a catering partner, or managing your events on CaterPro? Reach out through the options below."
                />

                <div className="grid gap-4 md:grid-cols-2">
                    <Card className="h-full">
                        <CardHeader>
                            <CardTitle className="text-lg">Customers</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3">
                            <CardDescription className="leading-relaxed">
                                Create a free customer account to explore packages and manage your
                                bookings, event tracking, payments, and reviews in one dashboard.
                            </CardDescription>
                            <Link href="/sign-up">
                                <Button>Create account</Button>
                            </Link>
                        </CardContent>
                    </Card>

                    <Card className="h-full">
                        <CardHeader>
                            <CardTitle className="text-lg">Catering partners</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3">
                            <CardDescription className="leading-relaxed">
                                Catering managers join CaterPro through our administrator approval
                                process. Register your interest by creating an account and contacting
                                the CaterPro team — verified managers can then publish packages.
                            </CardDescription>
                            <Link href="/sign-up">
                                <Button variant="outline">Get started</Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>

                <p className="text-center text-sm text-muted-foreground" role="status">
                    A dedicated contact form and support channels are coming soon.
                </p>
            </Container>
        </main>
    );
}
