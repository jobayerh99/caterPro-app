"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { DashboardNavItem } from "@/lib/type/ui";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

/**
 * Shared dashboard layout primitive (Phase 3 foundation only).
 * Sidebar on desktop, collapsible top nav on mobile. Role-specific
 * items/links are supplied by each dashboard in Phase 7/8 — this
 * component implements no dashboard features itself.
 */
export function DashboardShell({
    title,
    description,
    navItems,
    headerAction,
    children,
}: {
    title: string;
    description?: string;
    navItems: DashboardNavItem[];
    headerAction?: ReactNode;
    children: ReactNode;
}) {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    const nav = (
        <nav aria-label="Dashboard" className="flex flex-col gap-1">
            {navItems.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={cn(
                        "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        pathname === item.href
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground hover:bg-secondary"
                    )}
                >
                    {item.label}
                </Link>
            ))}
        </nav>
    );

    return (
        <Container className="py-8">
            <div className="flex flex-col gap-6 lg:flex-row">
                <aside className="hidden w-64 shrink-0 lg:block">
                    <div className="sticky top-24 rounded-2xl border border-border bg-card p-4 shadow-sm">{nav}</div>
                </aside>

                <div className="min-w-0 flex-1">
                    <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
                        <div className="flex flex-col gap-1">
                            <h1 className="font-heading text-3xl font-semibold">{title}</h1>
                            {description && <p className="text-sm text-muted-foreground">{description}</p>}
                        </div>
                        <div className="flex items-center gap-2">
                            {headerAction}
                            <Button
                                type="button"
                                variant="outline"
                                className="lg:hidden"
                                aria-expanded={isOpen}
                                aria-controls="dashboard-mobile-nav"
                                onClick={() => setIsOpen((open) => !open)}
                            >
                                Menu
                            </Button>
                        </div>
                    </header>

                    {isOpen && (
                        <div
                            id="dashboard-mobile-nav"
                            className="mb-6 rounded-2xl border border-border bg-card p-4 shadow-sm lg:hidden"
                        >
                            {nav}
                        </div>
                    )}

                    {children}
                </div>
            </div>
        </Container>
    );
}
