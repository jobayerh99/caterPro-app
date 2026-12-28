"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import {
    createCategory,
    deleteCategory,
    getAllCategories,
    updateCategory,
    updateCategoryStatus,
} from "@/lib/api/category";
import { uploadPackageImage as uploadImage } from "@/lib/api/package";
import type { Category } from "@/lib/type/category";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, LoadingState } from "@/components/states/feedback-states";

export default function AdminCategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [editing, setEditing] = useState<Category | null>(null);
    const [deleting, setDeleting] = useState<Category | null>(null);
    const [isWorking, setIsWorking] = useState(false);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState("");
    const [isUploading, setIsUploading] = useState(false);

    async function load() {
        setIsLoading(true);
        setError("");
        try {
            setCategories(await getAllCategories());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load categories.");
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const data = await getAllCategories();
                if (!cancelled) setCategories(data);
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load categories.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    function resetForm() {
        setEditing(null);
        setName("");
        setDescription("");
        setImage("");
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setNotice("");
        if (!name.trim()) return setError("Category name is required.");
        setIsWorking(true);
        try {
            if (editing) {
                await updateCategory(editing._id, { name: name.trim(), description: description.trim(), image });
                setNotice(`"${name.trim()}" updated.`);
                toast.success("Category updated");
            } else {
                await createCategory({ name: name.trim(), description: description.trim(), image });
                setNotice(`"${name.trim()}" created.`);
                toast.success("Category created");
            }
            resetForm();
            await load();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to save category.";
            setError(message);
            toast.error("Could not save category", { description: message });
        } finally {
            setIsWorking(false);
        }
    }

    async function handleToggle(category: Category) {
        setError("");
        try {
            await updateCategoryStatus(category._id, !category.isActive);
            setNotice(category.isActive ? `"${category.name}" deactivated.` : `"${category.name}" activated.`);
            toast.success(category.isActive ? "Category deactivated" : "Category activated");
            await load();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to update category status.";
            setError(message);
            toast.error("Could not update category", { description: message });
        }
    }

    async function handleDelete() {
        if (!deleting) return;
        setIsWorking(true);
        setError("");
        try {
            await deleteCategory(deleting._id);
            setNotice(`"${deleting.name}" deleted.`);
            toast.success("Category deleted");
            setDeleting(null);
            await load();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to delete category.";
            setError(message);
            toast.error("Could not delete category", { description: message });
        } finally {
            setIsWorking(false);
        }
    }

    async function handleImageFile(file: File | undefined) {
        if (!file) return;
        setIsUploading(true);
        setError("");
        try {
            setImage(await uploadImage(file));
        } catch (err) {
            const message = err instanceof Error ? err.message : "Image upload failed.";
            setError(message);
            toast.error("Image upload failed", { description: message });
        } finally {
            setIsUploading(false);
        }
    }

    return (
        <div className="flex flex-col gap-5">
            <h2 className="font-heading text-2xl font-semibold">Categories</h2>

            {notice && (
                <p role="status" className="rounded-lg bg-secondary px-4 py-3 text-sm font-medium">
                    {notice}
                </p>
            )}
            {error && (
                <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                    {error}
                </p>
            )}

            <Card>
                <CardContent className="p-5">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                        <h3 className="font-heading text-lg font-semibold">
                            {editing ? "Edit category" : "Create category"}
                        </h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField id="cat-name" label="Name">
                                <Input id="cat-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Wedding" />
                            </FormField>
                            <FormField id="cat-image" label="Image (optional)">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Input id="cat-image" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://... (or upload)" className="flex-1" />
                                    <Button type="button" variant="outline" size="sm" disabled={isUploading} onClick={() => document.getElementById("cat-image-file")?.click()}>
                                        {isUploading ? "Uploading..." : "Upload"}
                                    </Button>
                                    <input id="cat-image-file" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(e) => handleImageFile(e.target.files?.[0])} />
                                </div>
                                {image && (
                                    <Image src={image} alt="" width={160} height={100} className="mt-2 aspect-video w-40 rounded-lg border border-border object-cover" unoptimized />
                                )}
                            </FormField>
                            <div className="sm:col-span-2">
                                <FormField id="cat-desc" label="Description">
                                    <Textarea id="cat-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
                                </FormField>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button type="submit" disabled={isWorking || isUploading}>
                                {editing ? "Save changes" : "Create category"}
                            </Button>
                            {editing && (
                                <Button type="button" variant="outline" onClick={resetForm}>
                                    Cancel edit
                                </Button>
                            )}
                        </div>
                    </form>
                </CardContent>
            </Card>

            {isLoading ? (
                <LoadingState label="Loading categories..." />
            ) : categories.length === 0 ? (
                <EmptyState title="No categories yet" description="Create the first category above." />
            ) : (
                <div className="flex flex-col gap-3">
                    {categories.map((category) => (
                        <Card key={category._id}>
                            <CardContent className="flex flex-wrap items-center gap-4 p-4">
                                {category.image ? (
                                    <Image src={category.image} alt="" width={96} height={64} className="h-14 w-20 rounded-lg border border-border object-cover" unoptimized />
                                ) : (
                                    <span aria-hidden="true" className="flex h-14 w-20 items-center justify-center rounded-lg bg-secondary font-heading text-xl font-semibold text-primary/50">
                                        {category.name.charAt(0)}
                                    </span>
                                )}
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-semibold">{category.name}</p>
                                        <span className="text-xs text-muted-foreground">
                                            ({category.packageCount ?? 0} {category.packageCount === 1 ? "package" : "packages"})
                                        </span>
                                    </div>
                                    <p className="truncate text-sm text-muted-foreground">{category.description || "No description"}</p>
                                </div>
                                <Badge variant={category.isActive ? "gold" : "secondary"}>
                                    {category.isActive ? "Active" : "Inactive"}
                                </Badge>
                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setEditing(category);
                                            setName(category.name);
                                            setDescription(category.description ?? "");
                                            setImage(category.image ?? "");
                                        }}
                                    >
                                        Edit
                                    </Button>
                                    <Button type="button" variant="outline" size="sm" onClick={() => handleToggle(category)}>
                                        {category.isActive ? "Deactivate" : "Activate"}
                                    </Button>
                                    <Button type="button" variant="destructive" size="sm" onClick={() => setDeleting(category)}>
                                        Delete
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <ConfirmDialog
                open={deleting !== null}
                onOpenChange={(open) => {
                    if (!open) setDeleting(null);
                }}
                title="Delete this category?"
                description={`"${deleting?.name}" will be deleted. Categories still used by packages cannot be deleted.`}
                confirmLabel="Delete category"
                isConfirming={isWorking}
                onConfirm={handleDelete}
            />
        </div>
    );
}
