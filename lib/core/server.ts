import "server-only";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export const getSession = async () => {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    return session;
};

/**
 * Server-side dashboard guard. Guests go to sign-in (with a callback back
 * to the intended page); signed-in users with the wrong role go to
 * /unauthorized. Admins may enter any dashboard. This is defense-in-depth
 * only — backend APIs independently enforce roles (Phase 2 §4/§6).
 */
export const requireRole = async (allowedRoles: string[], intendedPath: string) => {
    const session = await getSession();

    if (!session?.user) {
        redirect(`/sign-in?callbackURL=${encodeURIComponent(intendedPath)}`);
    }

    const role = session.user.role ?? "customer";
    if (role !== "admin" && !allowedRoles.includes(role)) {
        redirect("/unauthorized");
    }

    return session;
};
