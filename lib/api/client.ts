/**
 * Frontend API convention (documented Phase 4 — no prior working example
 * existed after the obsolete job-board helpers were removed in Phase 1):
 * - All backend calls go through feature modules in lib/api/ (category.ts,
 *   package.ts, …); pages/components never fetch directly.
 * - Base URL: NEXT_PUBLIC_API_BASE_URL (Express backend).
 * - Auth: Better Auth JWT from GET /api/auth/token (session cookie),
 *   sent as Bearer; the backend (verifyToken) is the authority.
 * - Errors: server `message` is thrown as Error.message for UI display.
 */
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000").replace(/\/+$/, "");
const AUTH_BASE_URL = process.env.BETTER_AUTH_URL?.replace(/\/+$/, "");

// In-flight token fetches are shared so parallel dashboard calls (and the
// retry below) issue one /api/auth/token request instead of one per call.
// Nothing is cached after settlement, so logout/session changes are always
// picked up by the next request.
let tokenInFlight: Promise<string | null> | null = null;

async function fetchJwtTokenWithRetry(): Promise<string | null> {
    // One retry on network failure: a single transient token-endpoint hiccup
    // should not turn every dashboard API call into a 401. HTTP-level results
    // (e.g. guest 401) are not retried.
    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const response = await fetch(`${AUTH_BASE_URL || ""}/api/auth/token`, {
                credentials: "include",
            });
            if (!response.ok) return null;
            const body = await response.json();
            return typeof body?.token === "string" ? body.token : null;
        } catch {
            if (attempt === 1) return null;
        }
    }
    return null;
}

function getJwtToken(): Promise<string | null> {
    if (!tokenInFlight) {
        tokenInFlight = fetchJwtTokenWithRetry().finally(() => {
            tokenInFlight = null;
        });
    }
    return tokenInFlight;
}

type ApiRequestInit = RequestInit & { next?: { revalidate?: number } };

export async function apiRequest<T>(path: string, init: ApiRequestInit = {}): Promise<T> {
    const token = await getJwtToken();

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...init,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...init.headers,
        },
    });

    const body = await response.json().catch(() => null);

    if (!response.ok) {
        const message =
            (body && typeof body === "object" && "message" in body && typeof body.message === "string" && body.message) ||
            (body && typeof body === "object" && "error" in body && typeof body.error === "string" && body.error) ||
            `Request failed (${response.status})`;
        // Attach the HTTP status so callers can distinguish transient failures
        // (429/502/503/504 — worth one bounded retry) from permanent ones
        // (400/401/403 — never auto-retried). Existing callers see only .message.
        const error = new Error(message) as Error & { status?: number };
        error.status = response.status;
        throw error;
    }

    return body as T;
}
