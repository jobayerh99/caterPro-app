import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Next.js 16 Proxy (formerly Middleware): optimistic guest check only.
// Role authorization happens server-side in dashboard pages (requireRole)
// and independently on the Express backend — never trust this layer alone.
export function proxy(request: NextRequest) {
    const sessionCookie = getSessionCookie(request);
    const { pathname } = request.nextUrl;

    const isDashboard = pathname.startsWith("/dashboard");
    if (isDashboard && !sessionCookie) {
        const signInURL = new URL("/sign-in", request.url);
        signInURL.searchParams.set("callbackURL", pathname);
        return NextResponse.redirect(signInURL);
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*"],
};
