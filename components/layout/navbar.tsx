"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { signOut, useSession } from "@/lib/auth-client";
import { dashboardForRole } from "@/lib/auth-routing";
import { cn } from "@/lib/utils";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
    { label: "Home", href: "/" },
    { label: "Catering Services", href: "/packages" },
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
];

function Logo() {
    return (
        <Link href="/" className="flex items-center gap-2.5" aria-label="CaterPro home">
            <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-heading text-lg font-bold text-primary-foreground"
            >
                C
            </span>
            <span className="font-heading text-xl font-semibold tracking-tight">
                Cater<span className="text-accent">Pro</span>
            </span>
        </Link>
    );
}

function UserInitials({ name }: { name: string }) {
    const initials = name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
    return (
        <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground"
        >
            {initials || "?"}
        </span>
    );
}

export function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session, isPending } = useSession();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const user = session?.user;
    const dashboardPath = dashboardForRole(user?.role);
    const profilePath =
        user?.role === "admin"
            ? "/dashboard/admin/profile"
            : user?.role === "manager"
              ? "/dashboard/manager/profile"
              : "/dashboard/customer/profile";

    // Avatar: only render http(s) image URLs; fall back to initials when the
    // URL is missing/invalid or fails to load (e.g. an expired Google photo).
    const [brokenAvatarSrc, setBrokenAvatarSrc] = useState<string | null>(null);
    const avatarSrc = (() => {
        if (!user?.image || brokenAvatarSrc === user.image) return null;
        try {
            const url = new URL(user.image);
            return url.protocol === "http:" || url.protocol === "https:" ? user.image : null;
        } catch {
            return null;
        }
    })();

    async function handleLogout() {
        setIsMobileOpen(false);
        await signOut();
        router.push("/sign-in");
        router.refresh();
    }

    const linkClassName = (href: string) =>
        cn(
            "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary",
            pathname === href && "bg-secondary text-primary"
        );

    return (
        <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur transition-shadow">
            <Container>
                <div className="flex h-16 items-center justify-between gap-4">
                    <Logo />

                    <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
                        {NAV_LINKS.map((link) => (
                            <Link key={link.href} href={link.href} className={linkClassName(link.href)}>
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="hidden items-center gap-2 md:flex">
                        {isPending ? (
                            <span className="text-sm text-muted-foreground" role="status">
                                Loading...
                            </span>
                        ) : user ? (
                            <Menu.Root>
                                <Menu.Trigger
                                    aria-label="Account menu"
                                    className="flex items-center gap-2 rounded-full outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    {avatarSrc ? (
                                        <Image
                                            src={avatarSrc}
                                            alt=""
                                            width={36}
                                            height={36}
                                            className="h-9 w-9 rounded-full object-cover"
                                            onError={() => setBrokenAvatarSrc(user.image ?? null)}
                                        />
                                    ) : (
                                        <UserInitials name={user.name} />
                                    )}
                                </Menu.Trigger>
                                <Menu.Portal>
                                    <Menu.Positioner sideOffset={8} align="end">
                                        <Menu.Popup className="min-w-52 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none">
                                            <div className="px-3 py-2">
                                                <p className="truncate text-sm font-semibold">{user.name}</p>
                                                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                                            </div>
                                            <Menu.Item
                                                render={<Link href={dashboardPath} />}
                                                className="block cursor-pointer rounded-lg px-3 py-2 text-sm font-medium outline-none hover:bg-secondary focus:bg-secondary"
                                            >
                                                Dashboard
                                            </Menu.Item>
                                            <Menu.Item
                                                render={<Link href={profilePath} />}
                                                className="block cursor-pointer rounded-lg px-3 py-2 text-sm font-medium outline-none hover:bg-secondary focus:bg-secondary"
                                            >
                                                Profile
                                            </Menu.Item>
                                            <Menu.Item
                                                onClick={handleLogout}
                                                className="block cursor-pointer rounded-lg px-3 py-2 text-sm font-medium outline-none hover:bg-secondary focus:bg-secondary"
                                            >
                                                Logout
                                            </Menu.Item>
                                        </Menu.Popup>
                                    </Menu.Positioner>
                                </Menu.Portal>
                            </Menu.Root>
                        ) : (
                            <>
                                <Link
                                    href="/sign-in"
                                    className="rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
                                >
                                    Login
                                </Link>
                                <Link href="/sign-up">
                                    <Button>Register</Button>
                                </Link>
                            </>
                        )}
                    </div>

                    <button
                        type="button"
                        className="rounded-lg p-2 outline-none transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring md:hidden"
                        aria-expanded={isMobileOpen}
                        aria-controls="mobile-nav"
                        aria-label={isMobileOpen ? "Close menu" : "Open menu"}
                        onClick={() => setIsMobileOpen((open) => !open)}
                    >
                        <span aria-hidden="true" className="flex flex-col gap-1.5">
                            <span className="h-0.5 w-6 bg-foreground" />
                            <span className="h-0.5 w-6 bg-foreground" />
                            <span className="h-0.5 w-6 bg-foreground" />
                        </span>
                    </button>
                </div>
            </Container>

            {isMobileOpen && (
                <nav
                    id="mobile-nav"
                    aria-label="Mobile"
                    className="border-t border-border/70 bg-background md:hidden"
                >
                    <Container className="flex flex-col gap-1 py-4">
                        {NAV_LINKS.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsMobileOpen(false)}
                                className={linkClassName(link.href)}
                            >
                                {link.label}
                            </Link>
                        ))}
                        {user ? (
                            <>
                                <Link
                                    href={dashboardPath}
                                    onClick={() => setIsMobileOpen(false)}
                                    className={linkClassName(dashboardPath)}
                                >
                                    Dashboard
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-secondary"
                                >
                                    Logout
                                </button>
                            </>
                        ) : !isPending ? (
                            <>
                                <Link
                                    href="/sign-in"
                                    onClick={() => setIsMobileOpen(false)}
                                    className={linkClassName("/sign-in")}
                                >
                                    Login
                                </Link>
                                <Link href="/sign-up" onClick={() => setIsMobileOpen(false)} className="mt-1">
                                    <Button className="w-full">Register</Button>
                                </Link>
                            </>
                        ) : null}
                    </Container>
                </nav>
            )}
        </header>
    );
}
