export type UserRole = "customer" | "manager" | "admin";

export interface UserProfile {
    _id: string;
    name: string;
    email: string;
    image: string;
    emailVerified: boolean;
    role: UserRole;
    phoneNumber: string;
    address: string;
    businessName: string;
    businessDescription: string;
    businessAddress: string;
    businessImage: string;
    isActive: boolean;
    createdAt: string;
}

export interface ProfileUpdatePayload {
    name?: string;
    image?: string;
    phoneNumber?: string;
    address?: string;
    businessName?: string;
    businessDescription?: string;
    businessAddress?: string;
    businessImage?: string;
}
