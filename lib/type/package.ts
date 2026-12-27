export const FOOD_CATEGORIES = ["Main Course", "Appetizer", "Dessert", "Beverage"] as const;

export type FoodCategory = (typeof FOOD_CATEGORIES)[number];

export interface MenuItem {
    name: string;
    image: string;
    description: string;
    foodCategory: FoodCategory;
}

export interface CateringPackage {
    _id: string;
    name: string;
    description: string;
    categoryId: string;
    /** Current category name attached by the backend (not stored). */
    categoryName?: string | null;
    image: string;
    pricePerPerson: number;
    minGuestCount: number;
    menuItems: MenuItem[];
    additionalInfo: string;
    managerId: string;
    managerEmail?: string;
    isAvailable: boolean;
    createdAt: string;
    updatedAt?: string;
}

/** Create/update payload — managerId is derived server-side from the JWT. */
export interface PackagePayload {
    name: string;
    description: string;
    categoryId: string;
    image: string;
    pricePerPerson: number;
    minGuestCount: number;
    menuItems: MenuItem[];
    additionalInfo?: string;
    isAvailable?: boolean;
}

/** Public list item — managerId/managerEmail are stripped by the backend. */
export interface PublicPackage extends Omit<CateringPackage, "managerId" | "managerEmail"> {
    categoryName: string | null;
}

export interface PublicPackageDetail extends PublicPackage {
    manager: {
        name: string;
        image: string;
    };
}

export interface PackagePagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface PublicPackageListResponse {
    data: PublicPackage[];
    pagination: PackagePagination;
}

export interface PublicPackageQuery {
    search?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: "price-asc" | "price-desc" | "newest";
    page?: number;
    limit?: number;
}

export interface ApiSuccessResponse {
    success: boolean;
    message: string;
    insertedId?: string;
    modifiedCount?: number;
}
