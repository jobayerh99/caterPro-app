import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
// Prefer the env-configured URI; fall back to local MongoDB for development.
const client = new MongoClient(
    process.env.BETTER_AUTH_DB_URI || "mongodb://localhost:27017/caterProdb"
);
const db = client.db('caterProdb');

// Shared origin used as JWT issuer/audience so the Express backend can pin both claims.
const authBaseURL = process.env.BETTER_AUTH_URL?.replace(/\/+$/, "");

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    trustedOrigins: [
        "http://localhost:3000",
        "https://cater-pro-app.vercel.app",
    ],
    emailAndPassword: {
        enabled: true,
        // Password length policy enforced by Better Auth on sign-up/sign-in.
        minPasswordLength: 8,
        maxPasswordLength: 128,
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
    },
    user: {
        additionalFields: {
            // input:false makes this a trusted server-only field: clients can
            // never set it via sign-up/profile requests. Manager/Admin values
            // are assigned only by an existing Admin (or the secure bootstrap
            // script); everyone else defaults to "customer".
            role: {
                type: ["customer", "manager", "admin"],
                required: false,
                defaultValue: "customer",
                input: false,
            },
            // Profile fields (Phase 7) — edited only through the backend
            // profile API's field whitelist (PATCH /users/me/profile);
            // input:false keeps them out of the public sign-up contract.
            phoneNumber: { type: "string", required: false, input: false },
            address: { type: "string", required: false, input: false },
            businessName: { type: "string", required: false, input: false },
            businessDescription: { type: "string", required: false, input: false },
            businessAddress: { type: "string", required: false, input: false },
            businessImage: { type: "string", required: false, input: false },
            // Original Google OAuth picture, preserved by the backend profile
            // API when a custom avatar replaces it, so removing the custom
            // image can fall back to the Google picture. Server-only.
            googleImage: { type: "string", required: false, input: false },
            // Account activation (Phase 8): managed only by Admins through
            // PATCH /users/:id/status. Missing on legacy records = active.
            isActive: { type: "boolean", required: false, defaultValue: true, input: false },
        },
    },
    session: {
        // Persistent, secure cookie sessions that survive refresh/navigation.
        expiresIn: 60 * 60 * 24 * 7, // 7 days
        updateAge: 60 * 60 * 24, // refresh session expiry once per day
        cookieCache: {
            enabled: true,
            maxAge: 5 * 60, // 5 minutes
        },
    },
    plugins: [
        // Exposes GET /api/auth/jwks and GET /api/auth/token. The Express
        // backend verifies these JWTs remotely via JWKS (verifyToken.js) —
        // no competing token system is introduced.
        jwt({
            jwt: {
                issuer: authBaseURL,
                audience: authBaseURL,
                expirationTime: "15m",
                // Keep only identity claims the backend authorizes on.
                definePayload: ({ user }) => ({
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    image: user.image,
                    emailVerified: user.emailVerified,
                    role: user.role ?? "customer",
                }),
            },
        }),
    ],
    database: mongodbAdapter(db, {
        client,
    }),
});
