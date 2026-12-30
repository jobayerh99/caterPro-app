"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const QUICK_LINKS = [
    { label: "Home", href: "/" },
    { label: "Catering Services", href: "/packages" },
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
];

function Logo() {
    return (
        <Link href="/" className="flex shrink-0 items-center" aria-label="CaterPro home">
            {/* Full wordmark asset (transparent-background copy of the original
            "CaterPro Luxury Catering Logo.png", preserved in place).
            Public files are served from the root — never via /public. */}
            <Image
                src="/images/CaterPro Luxury Catering Logo.png"
                alt="CaterPro"
                width={1536}
                height={1024}
                priority
                className="h-11 w-auto object-contain sm:h-12"
            />
        </Link>
    );
}

export function Footer() {
    const [email, setEmail] = useState("");
    const [notice, setNotice] = useState("");

    // Newsletter is UI-only in Phase 3: there is no subscription backend,
    // so the form must never claim a successful subscription.
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setNotice("Newsletter subscription is coming soon. Thank you for your interest.");
    }

    return (
        <footer className="border-t border-border bg-secondary/60">
            <Container className="py-12">
                <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                    <div className="flex flex-col gap-3">
                        < Logo />
                        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                            A catering service management platform connecting customers with
                            authorized catering managers for events of every size.
                        </p>
                    </div>

                    <nav aria-label="Footer" className="flex flex-col gap-2">
                        <h3 className="text-sm font-semibold tracking-wide uppercase">Quick Links</h3>
                        {QUICK_LINKS.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex flex-col gap-2">
                        <h3 className="text-sm font-semibold tracking-wide uppercase">Get Started</h3>
                        <Link href="/sign-up" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                            Register as a customer
                        </Link>
                        <Link href="/sign-in" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                            Sign in to your account
                        </Link>
                        <Link href="/contact" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                            Become a Catering Partner
                        </Link>
                    </div>

                    <div className="flex flex-col gap-3">
                        <h3 className="text-sm font-semibold tracking-wide uppercase">Newsletter</h3>
                        <p className="text-sm text-muted-foreground">
                            Event inspiration and platform updates, once in a while.
                        </p>
                        <form onSubmit={handleSubmit} className="flex gap-2">
                            <label htmlFor="newsletter-email" className="sr-only">
                                Email address for newsletter
                            </label>
                            <Input
                                id="newsletter-email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Your email"
                                className="bg-background"
                            />
                            <Button type="submit" disabled={!email}>
                                Subscribe
                            </Button>
                        </form>
                        {notice && (
                            <p role="status" className="text-xs text-muted-foreground">
                                {notice}
                            </p>
                        )}
                    </div>
                </div>

                <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
                    <p>&copy; {new Date().getFullYear()} CaterPro. All rights reserved.</p>
                    <p>Pay after your event — simple, transparent catering.</p>
                </div>
            </Container>
        </footer>
    );
}
