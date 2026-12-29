import "server-only";

import { redirect } from "next/navigation";
import { auth, resetAuthClient } from "@/lib/auth";
import { headers } from "next/headers";

// Transient Mongo failures (selection timeout on a cold/frozen serverless
// instance, network blips, closed topology) must not crash every dashboard
// layout: reset the auth Mongo client once and retry getSession once.
// Genuine auth outcomes (null session, wrong role) are NOT errors here and
// keep flowing to the redirects below. Production logs showed
// MongoTopologyClosedError permanently wedging warm instances — with the
// old client replaced, the retry runs on a fresh topology.
const TRANSIENT_MONGO_ERROR =
    /MongoTopologyClosedError|MongoServerSelectionError|MongoNetworkError|Topology is closed|Server selection timed out|ECONNRESET|ETIMEDOUT|connection.*closed/i;

export const getSession = async () => {
    const requestHeaders = await headers();
    try {
        return await auth.api.getSession({
            headers: requestHeaders,
        });
    } catch (error) {
        const text = `${(error as { name?: string })?.name ?? ""} ${(error as { message?: string })?.message ?? ""}`;
        if (!TRANSIENT_MONGO_ERROR.test(text)) throw error;
        console.error("Session lookup hit a transient Mongo failure; resetting auth client and retrying once:", text.slice(0, 200));
        await resetAuthClient().catch(() => undefined);
        return await auth.api.getSession({
            headers: requestHeaders,
        });
    }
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
