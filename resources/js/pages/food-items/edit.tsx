import { Head, Link, useForm } from '@inertiajs/react';
import { ImagePlus, Upload, X } from 'lucide-react';
import type { ChangeEvent, DragEvent, FormEvent, KeyboardEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import {
    index,
    update,
} from '@/actions/App/Http/Controllers/FoodItemController';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Vendor = { id: number; name: string };
type FoodItem = {
    id: number;
    vendor_id: number;
    name: string;
    category: string | null;
    price: string | number;
    description: string | null;
    is_available: boolean;
};

const maxImageSize = 10 * 1024 * 1024;
const acceptedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];

export default function EditFoodItem({
    foodItem,
    vendors,
    imageUrl,
}: {
    foodItem: FoodItem;
    vendors: Vendor[];
    imageUrl: string | null;
}) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [imageError, setImageError] = useState<string | null>(null);
    const { data, setData, post, processing, errors } = useForm<{
        vendor_id: string;
        name: string;
        category: string;
        price: string;
        description: string;
        image: File | null;
        is_available: boolean;
        _method: 'PUT';
    }>({
        vendor_id: String(foodItem.vendor_id),
        name: foodItem.name,
        category: foodItem.category || '',
        price: String(foodItem.price),
        description: foodItem.description || '',
        image: null,
        is_available: foodItem.is_available,
        _method: 'PUT',
    });

    useEffect(() => {
        if (!preview) {
            return;
        }

        return () => URL.revokeObjectURL(preview);
    }, [preview]);

    function handleFile(file: File): void {
        if (!acceptedImageTypes.includes(file.type)) {
            setImageError('Choose a JPG, PNG, or WEBP image.');

            return;
        }

        if (file.size > maxImageSize) {
            setImageError('The image must be 10 MB or smaller.');

            return;
        }

        setImageError(null);
        setData('image', file);
        setPreview(URL.createObjectURL(file));
    }

    function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
        const file = event.target.files?.[0];

        if (file) {
            handleFile(file);
        }
    }

    function handleDrop(event: DragEvent<HTMLDivElement>): void {
        event.preventDefault();
        setIsDragging(false);

        const file = event.dataTransfer.files?.[0];

        if (file) {
            handleFile(file);
        }
    }

    function handleDropzoneKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            fileInputRef.current?.click();
        }
    }

    function cancelImageReplacement(): void {
        setPreview(null);
        setData('image', null);
        setImageError(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        post(update.url(foodItem));
    }

    const visibleImage = preview ?? imageUrl;

    return (
        <>
            <Head title={`Edit ${foodItem.name}`} />
            <div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Edit Food Item
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Update menu item details.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="max-w-2xl space-y-6"
                    encType="multipart/form-data"
                >
                    <div className="grid gap-5 rounded-xl border bg-card p-5">
                        <label className="grid gap-2 text-sm font-medium">
                            Vendor
                            <select
                                className="h-9 rounded-md border bg-background px-3"
                                value={data.vendor_id}
                                onChange={(event) =>
                                    setData('vendor_id', event.target.value)
                                }
                                required
                            >
                                {vendors.map((vendor) => (
                                    <option key={vendor.id} value={vendor.id}>
                                        {vendor.name}
                                    </option>
                                ))}
                            </select>
                            {errors.vendor_id && (
                                <span className="text-xs text-destructive">
                                    {errors.vendor_id}
                                </span>
                            )}
                        </label>

                        <label className="grid gap-2 text-sm font-medium">
                            Name
                            <Input
                                value={data.name}
                                onChange={(event) =>
                                    setData('name', event.target.value)
                                }
                                required
                            />
                            {errors.name && (
                                <span className="text-xs text-destructive">
                                    {errors.name}
                                </span>
                            )}
                        </label>

                        <label className="grid gap-2 text-sm font-medium">
                            Category
                            <Input
                                value={data.category}
                                onChange={(event) =>
                                    setData('category', event.target.value)
                                }
                            />
                        </label>

                        <label className="grid gap-2 text-sm font-medium">
                            Price
                            <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={data.price}
                                onChange={(event) =>
                                    setData('price', event.target.value)
                                }
                                required
                            />
                            {errors.price && (
                                <span className="text-xs text-destructive">
                                    {errors.price}
                                </span>
                            )}
                        </label>

                        <label className="grid gap-2 text-sm font-medium">
                            Description
                            <textarea
                                className="min-h-24 rounded-md border bg-background p-3"
                                value={data.description}
                                onChange={(event) =>
                                    setData('description', event.target.value)
                                }
                            />
                        </label>

                        <div className="grid gap-2">
                            <label
                                htmlFor="food-item-image"
                                className="text-sm font-medium"
                            >
                                Food Item Picture
                                <span className="ml-1 font-normal text-muted-foreground">
                                    (Optional)
                                </span>
                            </label>
                            <input
                                ref={fileInputRef}
                                id="food-item-image"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                aria-describedby="food-item-image-help"
                                onChange={handleFileChange}
                            />

                            <div
                                role="button"
                                tabIndex={0}
                                aria-label={
                                    preview
                                        ? 'Choose a replacement picture'
                                        : imageUrl
                                          ? 'Replace current food item picture'
                                          : 'Choose or drop a food item picture'
                                }
                                onKeyDown={handleDropzoneKeyDown}
                                onDragOver={(event) => {
                                    event.preventDefault();
                                    setIsDragging(true);
                                }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={`group relative flex min-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed text-center transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                                    isDragging
                                        ? 'border-cyan-400 bg-cyan-400/10'
                                        : 'border-muted-foreground/25 hover:border-cyan-400/50 hover:bg-muted/20'
                                }`}
                            >
                                {visibleImage ? (
                                    <>
                                        <img
                                            src={visibleImage}
                                            alt={`${foodItem.name} preview`}
                                            className="h-64 w-full object-cover"
                                        />
                                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-black/70 px-4 py-3 text-white backdrop-blur-sm">
                                            <div className="flex min-w-0 items-center gap-2">
                                                <ImagePlus className="size-4 shrink-0 text-cyan-400" />
                                                <span className="truncate text-xs">
                                                    {data.image?.name ??
                                                        (preview
                                                            ? 'Replacement picture selected'
                                                            : 'Current picture')}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    size="sm"
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        fileInputRef.current?.click();
                                                    }}
                                                >
                                                    Replace picture
                                                </Button>
                                                {preview && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label="Cancel picture replacement"
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            cancelImageReplacement();
                                                        }}
                                                    >
                                                        <X className="size-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-cyan-500/10">
                                            <Upload className="size-6 text-muted-foreground transition-colors group-hover:text-cyan-400" />
                                        </div>
                                        <p className="text-sm font-medium">
                                            Drag and drop a picture here
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            or click to choose a file
                                        </p>
                                    </>
                                )}
                                <p
                                    id="food-item-image-help"
                                    className={`text-[11px] text-muted-foreground ${
                                        visibleImage
                                            ? 'absolute top-3 rounded bg-black/60 px-2 py-1 text-white'
                                            : 'mt-3'
                                    }`}
                                >
                                    JPG, PNG, or WEBP · Maximum 10 MB
                                </p>
                            </div>
                            {(imageError || errors.image) && (
                                <p className="text-xs text-destructive">
                                    {imageError || errors.image}
                                </p>
                            )}
                        </div>

                        <label className="flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={data.is_available}
                                onChange={(event) =>
                                    setData(
                                        'is_available',
                                        event.target.checked,
                                    )
                                }
                            />
                            Available for ordering
                        </label>
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button asChild type="button" variant="outline">
                            <Link href={index.url()}>Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
