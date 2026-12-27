import { apiRequest } from "@/lib/api/client";
import type { ApiSuccessResponse } from "@/lib/type/package";
import type { Category, CategoryPayload } from "@/lib/type/category";

/** Public: active categories only. */
export const getActiveCategories = () => apiRequest<Category[]>("/categories");

/** Admin only (used by the Phase 8 admin UI). */
export const getAllCategories = () => apiRequest<Category[]>("/categories/all");

export const createCategory = (payload: CategoryPayload) =>
    apiRequest<ApiSuccessResponse>("/categories", {
        method: "POST",
        body: JSON.stringify(payload),
    });

export const updateCategory = (id: string, payload: Partial<CategoryPayload>) =>
    apiRequest<ApiSuccessResponse>(`/categories/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
    });

export const updateCategoryStatus = (id: string, isActive: boolean) =>
    apiRequest<ApiSuccessResponse>(`/categories/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
    });

export const deleteCategory = (id: string) =>
    apiRequest<ApiSuccessResponse>(`/categories/${id}`, { method: "DELETE" });
