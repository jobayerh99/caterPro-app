export interface Category {
    _id: string;
    name: string;
    /** Stable slug for system default categories (optional on legacy records). */
    slug?: string;
    description: string;
    image: string;
    isActive: boolean;
    packageCount?: number;
    createdAt: string;
    updatedAt?: string;
}

export interface CategoryPayload {
    name: string;
    description?: string;
    image?: string;
    isActive?: boolean;
}
