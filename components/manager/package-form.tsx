"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { getActiveCategories } from "@/lib/api/category";
import { createPackage, updatePackage, uploadPackageImage } from "@/lib/api/package";
import type { Category } from "@/lib/type/category";
import { FOOD_CATEGORIES, type CateringPackage, type MenuItem, type PackagePayload } from "@/lib/type/package";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { toast } from "sonner";
import { ErrorState, LoadingState } from "@/components/states/feedback-states";

const emptyMenuItem = (): MenuItem => ({ name: "", image: "", description: "", foodCategory: "Main Course" });

interface PackageFormProps {
    initialPackage?: CateringPackage;
    /** Optional override for admin moderation edits; defaults to manager CRUD. */
    onSave?: (payload: PackagePayload) => Promise<unknown>;
    redirectTo?: string;
}

export function PackageForm({
    initialPackage,
    onSave,
    redirectTo = "/dashboard/manager/packages",
}: PackageFormProps) {
    const router = useRouter();
    const isEdit = Boolean(initialPackage);

    const [name, setName] = useState(initialPackage?.name ?? "");
    const [description, setDescription] = useState(initialPackage?.description ?? "");
    const [categoryId, setCategoryId] = useState(initialPackage?.categoryId ?? "");
    const [image, setImage] = useState(initialPackage?.image ?? "");
    const [pricePerPerson, setPricePerPerson] = useState(
        initialPackage ? String(initialPackage.pricePerPerson) : ""
    );
    const [minGuestCount, setMinGuestCount] = useState(
        initialPackage ? String(initialPackage.minGuestCount) : ""
    );
    const [additionalInfo, setAdditionalInfo] = useState(initialPackage?.additionalInfo ?? "");
    const [isAvailable, setIsAvailable] = useState(initialPackage?.isAvailable ?? true);
    const [menuItems, setMenuItems] = useState<MenuItem[]>(
        initialPackage?.menuItems?.length ? initialPackage.menuItems : [emptyMenuItem()]
    );

    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoadingCategories, setIsLoadingCategories] = useState(true);
    const [categoryError, setCategoryError] = useState("");
    const [categoryAttempt, setCategoryAttempt] = useState(0);
    const [error, setError] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [uploadingField, setUploadingField] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        getActiveCategories()
            .then((data) => {
                if (cancelled) return;
                setCategories(data);
                // Default a new package to the first active category.
                setCategoryId((current) => current || data[0]?._id || "");
            })
            .catch((err) => {
                if (!cancelled) setCategoryError(err instanceof Error ? err.message : "Failed to load categories");
            })
            .finally(() => {
                if (!cancelled) setIsLoadingCategories(false);
            });
        return () => {
            cancelled = true;
        };
    }, [categoryAttempt]);

    async function handleImageFile(field: string, file: File | undefined, apply: (url: string) => void) {
        if (!file) return;
        setError("");
        setUploadingField(field);
        try {
            const url = await uploadPackageImage(file);
            apply(url);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Image upload failed. The package was not saved.";
            setError(message);
            toast.error("Image upload failed", { description: message });
        } finally {
            setUploadingField(null);
        }
    }

    function updateMenuItem(index: number, patch: Partial<MenuItem>) {
        setMenuItems((items) => items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        const price = Number(pricePerPerson);
        const guests = Number(minGuestCount);

        if (!name.trim()) return setError("Package name is required.");
        if (!description.trim()) return setError("Description is required.");
        if (!categoryId) return setError("Please select a category.");
        if (!categories.some((category) => category._id === categoryId)) {
            return setError("The selected category is no longer available. Please choose another category.");
        }
        if (!/^https?:\/\/.+/i.test(image.trim())) {
            return setError("Please upload a package image (or paste an image URL).");
        }
        if (!Number.isFinite(price) || price <= 0) return setError("Price per person must be greater than 0.");
        if (!Number.isInteger(guests) || guests < 1) return setError("Minimum guest count must be at least 1.");
        if (menuItems.length === 0) return setError("Add at least one menu item.");
        for (const item of menuItems) {
            if (!item.name.trim()) return setError("Every menu item needs a name.");
            if (!item.description.trim()) return setError(`Menu item "${item.name || "Untitled"}" needs a description.`);
        }

        const payload: PackagePayload = {
            name: name.trim(),
            description: description.trim(),
            categoryId,
            image: image.trim(),
            pricePerPerson: price,
            minGuestCount: guests,
            menuItems: menuItems.map((item) => ({ ...item, name: item.name.trim(), description: item.description.trim() })),
            additionalInfo: additionalInfo.trim(),
            isAvailable,
        };

        setIsSaving(true);
        try {
            if (onSave) {
                await onSave(payload);
            } else if (isEdit && initialPackage) {
                await updatePackage(initialPackage._id, payload);
            } else {
                await createPackage(payload);
            }
            // Toast first, then navigate only. Do NOT call router.refresh()
            // alongside push(): racing refresh against the navigation's RSC
            // fetch can abort it and surface a full-page server error in
            // production (the destination page loads its own data on mount).
            toast.success(isEdit ? "Package updated successfully" : "Package created successfully", {
                duration: 5000,
            });
            router.push(redirectTo);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to save package.";
            setError(message);
            toast.error("Could not save package", { description: message });
        } finally {
            setIsSaving(false);
        }
    }

    if (isLoadingCategories) return <LoadingState label="Loading categories..." />;

    const selectClassName =
        "flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
            {categoryError && (
                <ErrorState
                    title="Could not load categories"
                    description={categoryError}
                    onRetry={() => {
                        setCategoryError("");
                        setIsLoadingCategories(true);
                        setCategoryAttempt((n) => n + 1);
                    }}
                />
            )}
            {!categoryError && !isLoadingCategories && categories.length === 0 && (
                <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                    <p>Categories are being prepared by the system and could not be loaded yet. Please retry in a moment.</p>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setIsLoadingCategories(true);
                            setCategoryAttempt((n) => n + 1);
                        }}
                    >
                        Try again
                    </Button>
                </div>
            )}
            {error && (
                <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                    {error}
                </p>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Package details</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField id="pkg-name" label="Package name">
                        <Input id="pkg-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Royal Wedding Feast" />
                    </FormField>
                    <FormField id="pkg-category" label="Category">
                        <select
                            id="pkg-category"
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            className={selectClassName}
                        >
                            <option value="">Select a category</option>
                            {categories.map((category) => (
                                <option key={category._id} value={category._id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </FormField>
                    <div className="sm:col-span-2">
                        <FormField id="pkg-description" label="Description">
                            <Textarea
                                id="pkg-description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="What makes this package special?"
                            />
                        </FormField>
                    </div>
                    <FormField id="pkg-price" label="Price per person">
                        <Input
                            id="pkg-price"
                            type="number"
                            min="1"
                            step="0.01"
                            value={pricePerPerson}
                            onChange={(e) => setPricePerPerson(e.target.value)}
                            placeholder="e.g. 25"
                        />
                    </FormField>
                    <FormField id="pkg-guests" label="Minimum guest count">
                        <Input
                            id="pkg-guests"
                            type="number"
                            min="1"
                            step="1"
                            value={minGuestCount}
                            onChange={(e) => setMinGuestCount(e.target.value)}
                            placeholder="e.g. 50"
                        />
                    </FormField>
                    <div className="sm:col-span-2">
                        <FormField id="pkg-image" label="Package image" hint="Upload an image or paste an image URL.">
                            <div className="flex flex-wrap items-center gap-2">
                                <Input
                                    id="pkg-image"
                                    value={image}
                                    onChange={(e) => setImage(e.target.value)}
                                    placeholder="https://..."
                                    className="flex-1"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={uploadingField === "package"}
                                    onClick={() => document.getElementById("pkg-image-file")?.click()}
                                >
                                    {uploadingField === "package" ? "Uploading..." : "Upload image"}
                                </Button>
                                <input
                                    id="pkg-image-file"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    className="sr-only"
                                    onChange={(e) => handleImageFile("package", e.target.files?.[0], setImage)}
                                />
                            </div>
                            {image && (
                                <Image
                                    src={image}
                                    alt="Package preview"
                                    width={320}
                                    height={180}
                                    className="mt-2 aspect-video w-full max-w-sm rounded-xl border border-border object-cover"
                                    unoptimized
                                />
                            )}
                        </FormField>
                    </div>
                    <div className="sm:col-span-2">
                        <FormField id="pkg-additional" label="Additional information (optional)">
                            <Textarea
                                id="pkg-additional"
                                value={additionalInfo}
                                onChange={(e) => setAdditionalInfo(e.target.value)}
                                placeholder="Anything guests should know about this package"
                            />
                        </FormField>
                    </div>
                    <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
                        <input
                            type="checkbox"
                            checked={isAvailable}
                            onChange={(e) => setIsAvailable(e.target.checked)}
                            className="h-4 w-4 accent-primary"
                        />
                        Available for booking
                    </label>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <CardTitle>Included menu items</CardTitle>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setMenuItems((items) => [...items, emptyMenuItem()])}
                    >
                        Add menu item
                    </Button>
                </CardHeader>
                <CardContent className="flex flex-col gap-5">
                    {menuItems.map((item, index) => (
                        <div key={index} className="flex flex-col gap-3 rounded-xl border border-border bg-secondary/40 p-4">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-semibold">Menu item {index + 1}</p>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    disabled={menuItems.length === 1}
                                    onClick={() => setMenuItems((items) => items.filter((_, i) => i !== index))}
                                >
                                    Remove
                                </Button>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <FormField id={`menu-name-${index}`} label="Item name">
                                    <Input
                                        id={`menu-name-${index}`}
                                        value={item.name}
                                        onChange={(e) => updateMenuItem(index, { name: e.target.value })}
                                        placeholder="e.g. Chicken Biryani"
                                    />
                                </FormField>
                                <FormField id={`menu-category-${index}`} label="Food category">
                                    <select
                                        id={`menu-category-${index}`}
                                        value={item.foodCategory}
                                        onChange={(e) => updateMenuItem(index, { foodCategory: e.target.value as MenuItem["foodCategory"] })}
                                        className={selectClassName}
                                    >
                                        {FOOD_CATEGORIES.map((category) => (
                                            <option key={category} value={category}>
                                                {category}
                                            </option>
                                        ))}
                                    </select>
                                </FormField>
                                <div className="sm:col-span-2">
                                    <FormField id={`menu-desc-${index}`} label="Description">
                                        <Input
                                            id={`menu-desc-${index}`}
                                            value={item.description}
                                            onChange={(e) => updateMenuItem(index, { description: e.target.value })}
                                            placeholder="Short description of the dish"
                                        />
                                    </FormField>
                                </div>
                                <div className="sm:col-span-2">
                                    <FormField id={`menu-image-${index}`} label="Image (optional)">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Input
                                                id={`menu-image-${index}`}
                                                value={item.image}
                                                onChange={(e) => updateMenuItem(index, { image: e.target.value })}
                                                placeholder="https://... (or upload)"
                                                className="flex-1"
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={uploadingField === `menu-${index}`}
                                                onClick={() => document.getElementById(`menu-image-file-${index}`)?.click()}
                                            >
                                                {uploadingField === `menu-${index}` ? "Uploading..." : "Upload"}
                                            </Button>
                                            <input
                                                id={`menu-image-file-${index}`}
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp,image/gif"
                                                className="sr-only"
                                                onChange={(e) =>
                                                    handleImageFile(`menu-${index}`, e.target.files?.[0], (url) =>
                                                        updateMenuItem(index, { image: url })
                                                    )
                                                }
                                            />
                                        </div>
                                        {item.image && (
                                            <Image
                                                src={item.image}
                                                alt=""
                                                width={160}
                                                height={100}
                                                className="mt-2 aspect-video w-40 rounded-lg border border-border object-cover"
                                                unoptimized
                                            />
                                        )}
                                    </FormField>
                                </div>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <div className="flex flex-wrap gap-2">
                <Button
                    type="submit"
                    size="lg"
                    disabled={
                        isSaving ||
                        uploadingField !== null ||
                        isLoadingCategories ||
                        Boolean(categoryError) ||
                        categories.length === 0
                    }
                >
                    {isSaving ? "Saving..." : isEdit ? "Save changes" : "Create package"}
                </Button>
                <Button type="button" variant="outline" size="lg" onClick={() => router.push(redirectTo)}>
                    Cancel
                </Button>
            </div>
        </form>
    );
}
