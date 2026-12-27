import { apiRequest } from "@/lib/api/client";
import type { ProfileUpdatePayload, UserProfile } from "@/lib/type/user";

export const getMyProfile = () => apiRequest<UserProfile>("/users/me");

export const updateMyProfile = (payload: ProfileUpdatePayload) =>
    apiRequest<UserProfile>("/users/me/profile", {
        method: "PATCH",
        body: JSON.stringify(payload),
    });
