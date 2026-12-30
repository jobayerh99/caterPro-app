import { apiRequest } from "@/lib/api/client";
import type {
    ApiSuccessResponse,
    CateringPackage,
    PackagePayload,
    PublicPackage,
    PublicPackageDetail,
    PublicPackageListResponse,
    PublicPackageQuery,
} from "@/lib/type/package";

/** Public discovery (no auth required; token is attached only if signed in). */
export function getPublicPackages(
    query: PublicPackageQuery = {},
    revalidate = 60
): Promise<PublicPackageListResponse> {
    const params = new URLSearchParams();
    if (query.search) params.set("search", query.search);
    if (query.category) params.set("category", query.category);
    if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
    if (query.maxPrice !== undefined) params.set("maxPrice", String(query.maxPrice));
    if (query.sort) params.set("sort", query.sort);
    if (query.page) params.set("page", String(query.page));
    if (query.limit) params.set("limit", String(query.limit));
    const suffix = params.toString() ? `?${params.toString()}` : "";
    return apiRequest<PublicPackageListResponse>(`/packages${suffix}`, { next: { revalidate } });
}

/** Homepage featured packages: newest 8 publicly available (backend rule). */
export function getFeaturedPackages(): Promise<PublicPackage[]> {
    return apiRequest<PublicPackage[]>("/packages/featured", { next: { revalidate: 60 } });
}

export function getPackageById(id: string): Promise<PublicPackageDetail> {
    return apiRequest<PublicPackageDetail>(`/packages/${id}`, { next: { revalidate: 60 } });
}

export const getOwnPackages = () => apiRequest<CateringPackage[]>("/packages/manager");

export const getOwnPackage = (id: string) => apiRequest<CateringPackage>(`/packages/manager/${id}`);

export const createPackage = (payload: PackagePayload) =>
    apiRequest<ApiSuccessResponse>("/packages", {
        method: "POST",
        body: JSON.stringify(payload),
    });

export const updatePackage = (id: string, payload: PackagePayload) =>
    apiRequest<ApiSuccessResponse>(`/packages/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
    });

export const updatePackageAvailability = (id: string, isAvailable: boolean) =>
    apiRequest<ApiSuccessResponse>(`/packages/${id}/availability`, {
        method: "PATCH",
        body: JSON.stringify({ isAvailable }),
    });

export const deletePackage = (id: string) =>
    apiRequest<ApiSuccessResponse>(`/packages/${id}`, { method: "DELETE" });

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

/**
 * Uploads an image to the backend ImgBB proxy and returns the hosted URL.
 * The ImgBB key never reaches the browser. Throws on validation/upload
 * failure so a package is never saved with a broken image state.
 */
function fileToDataUrl(file: File): Promise<string> {
    return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error("Could not read the selected image."));
        reader.readAsDataURL(file);
    });
}

export async function uploadPackageImage(file: File): Promise<string> {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        throw new Error("Please choose a JPEG, PNG, WebP, or GIF image.");
    }
    if (file.size > MAX_IMAGE_BYTES) {
        throw new Error("Image must be 10 MB or smaller.");
    }

    const image = await fileToDataUrl(file);

    const result = await apiRequest<{ url: string }>("/uploads/image", {
        method: "POST",
        body: JSON.stringify({ image, name: file.name }),
    });
    return result.url;
}

const SIGNUP_MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const SIGNUP_ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Pre-authentication signup photo upload via the narrow public backend
 * endpoint (ImgBB key stays server-side). Stricter than package uploads:
 * JPEG/PNG/WebP only, 5 MB max. Returns the permanent hosted URL.
 */
export async function uploadSignupImage(file: File): Promise<string> {
    if (!SIGNUP_ALLOWED_IMAGE_TYPES.includes(file.type)) {
        throw new Error("Please choose a JPEG, PNG, or WebP image.");
    }
    if (file.size > SIGNUP_MAX_IMAGE_BYTES) {
        throw new Error("Profile photo must be 5 MB or smaller.");
    }

    const image = await fileToDataUrl(file);

    const result = await apiRequest<{ url: string }>("/uploads/signup-image", {
        method: "POST",
        body: JSON.stringify({ image, name: file.name }),
    });
    return result.url;
}
