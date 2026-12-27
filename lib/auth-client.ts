import { createAuthClient } from "better-auth/react"
import { jwtClient, inferAdditionalFields } from "better-auth/client/plugins"
import type { auth } from "@/lib/auth"

export const authClient = createAuthClient({
    /** The base URL of the server (optional if you're using the same domain) */
    baseURL: process.env.BETTER_AUTH_URL,
    plugins: [
        // Enables authClient.getToken() / jwks() used for backend API calls.
        jwtClient(),
        // Types the trusted `role` additional field on session/client code.
        inferAdditionalFields<typeof auth>(),
    ],
})

export const { signIn, signUp, signOut, useSession } = authClient
