import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ImagePlus,
    MapPin,
    Plus,
    Star,
    Store,
    Upload,
    Utensils,
    X,
} from 'lucide-react';
import type { ChangeEvent, DragEvent, FormEvent, KeyboardEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import {
    foodItem as foodDetails,
    vendors as browseVendors,
} from '@/actions/App/Http/Controllers/CatalogController';
import { store as createFoodItem } from '@/actions/App/Http/Controllers/FoodItemController';
import CreateReviewForm from '@/components/create-review-form';
import ReviewCard from '@/components/review-card';
import type { ReviewCardData } from '@/components/review-card';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { login } from '@/routes';
import type { BreadcrumbItem } from '@/types';

const maxFoodImageSize = 10 * 1024 * 1024;
const acceptedFoodImageTypes = ['image/jpeg', 'image/png', 'image/webp'];

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Vendor Details',
        href: browseVendors.url(),
    },
];

type VendorFoodItem = {
    id: number;
    name: string;
    category: string | null;
    price: string | number;
    description: string | null;
    image_url: string | null;
};

type VendorDetails = {
    id: number;
    name: string;
    location: string;
    description: string | null;
    image_url: string | null;
    reviews_avg_rating: number | null;
    reviews_count: number;
    food_items: VendorFoodItem[];
    reviews: ReviewCardData[];
};

function AddFoodDialog({ vendor }: { vendor: VendorDetails }) {
    const [open, setOpen] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [imageError, setImageError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { data, setData, post, processing, errors, reset } = useForm<{
        vendor_id: number;
        name: string;
        category: string;
        price: string;
        description: string;
        image: File | null;
        is_available: boolean;
        return_to_vendor: boolean;
    }>({
        vendor_id: vendor.id,
        name: '',
        category: '',
        price: '',
        description: '',
        image: null,
        is_available: true,
        return_to_vendor: true,
    });

    useEffect(() => {
        if (!preview) {
            return;
        }

        return () => URL.revokeObjectURL(preview);
    }, [preview]);

    function handleImage(file: File): void {
        if (!acceptedFoodImageTypes.includes(file.type)) {
            setImageError('Choose a JPG, PNG, or WEBP image.');

            return;
        }

        if (file.size > maxFoodImageSize) {
            setImageError('The image must be 10 MB or smaller.');

            return;
        }

        setImageError(null);
        setData('image', file);
        setPreview(URL.createObjectURL(file));
    }

    function handleImageChange(event: ChangeEvent<HTMLInputElement>): void {
        const file = event.target.files?.[0];

        if (file) {
            handleImage(file);
        }
    }

    function handleImageDrop(event: DragEvent<HTMLDivElement>): void {
        event.preventDefault();
        setIsDragging(false);

        const file = event.dataTransfer.files?.[0];

        if (file) {
            handleImage(file);
        }
    }

    function handleImageKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            fileInputRef.current?.click();
        }
    }

    function removeImage(): void {
        setPreview(null);
        setData('image', null);
        setImageError(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        post(createFoodItem.url(), {
            forceFormData: true,
            onSuccess: () => {
                reset();
                setPreview(null);
                setImageError(null);
                setOpen(false);
            },
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus />
                    Add food
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Add food to {vendor.name}</DialogTitle>
                    <DialogDescription>
                        Add a new item to this stall’s menu.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="grid gap-4">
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
                        {errors.category && (
                            <span className="text-xs text-destructive">
                                {errors.category}
                            </span>
                        )}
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
                            className="min-h-20 rounded-md border bg-background p-3"
                            value={data.description}
                            onChange={(event) =>
                                setData('description', event.target.value)
                            }
                        />
                        {errors.description && (
                            <span className="text-xs text-destructive">
                                {errors.description}
                            </span>
                        )}
                    </label>
                    <div className="grid gap-2">
                        <label
                            htmlFor="food-image"
                            className="text-sm font-medium"
                        >
                            Food picture (optional)
                        </label>
                        <input
                            ref={fileInputRef}
                            id="food-image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            aria-describedby="food-image-help"
                            onChange={handleImageChange}
                        />
                        {preview ? (
                            <div
                                onDragOver={(event) => {
                                    event.preventDefault();
                                    setIsDragging(true);
                                }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={handleImageDrop}
                                className={`relative overflow-hidden rounded-xl border bg-muted/20 ${
                                    isDragging ? 'border-2 border-cyan-400' : ''
                                }`}
                            >
                                <img
                                    src={preview}
                                    alt="Food item preview"
                                    className="h-48 w-full object-cover"
                                />
                                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-black/70 px-3 py-2 text-white backdrop-blur-sm">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <ImagePlus className="size-4 shrink-0 text-cyan-400" />
                                        <span className="truncate text-xs">
                                            {data.image?.name}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            size="sm"
                                            onClick={() =>
                                                fileInputRef.current?.click()
                                            }
                                        >
                                            Choose another
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            aria-label="Remove selected image"
                                            onClick={removeImage}
                                        >
                                            <X />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div
                                role="button"
                                tabIndex={0}
                                aria-label="Choose or drop a food item picture"
                                onKeyDown={handleImageKeyDown}
                                onDragOver={(event) => {
                                    event.preventDefault();
                                    setIsDragging(true);
                                }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={handleImageDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={`group flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-6 text-center transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                                    isDragging
                                        ? 'border-cyan-400 bg-cyan-400/10'
                                        : 'border-muted-foreground/25 hover:border-cyan-400/50 hover:bg-muted/20'
                                }`}
                            >
                                <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-cyan-500/10">
                                    <Upload className="size-5 text-muted-foreground transition-colors group-hover:text-cyan-400" />
                                </div>
                                <p className="text-sm font-medium">
                                    Drag and drop a picture here
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    or click to choose a file
                                </p>
                                <p
                                    id="food-image-help"
                                    className="mt-2 text-[11px] text-muted-foreground"
                                >
                                    JPG, PNG, or WEBP · Maximum 10 MB
                                </p>
                            </div>
                        )}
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
                                setData('is_available', event.target.checked)
                            }
                        />
                        Available for ordering
                    </label>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">
                                Cancel
                            </Button>
                        </DialogClose>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Adding...' : 'Add food'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function VendorPage({
    vendor,
    canReview,
    canRespond,
    canManageFood,
}: {
    vendor: VendorDetails;
    canReview: boolean;
    canRespond: boolean;
    canManageFood: boolean;
}) {
    return (
        <>
            <Head title={vendor.name} />
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:px-8">
                <Button asChild variant="ghost" className="w-fit px-0">
                    <Link href={browseVendors()}>
                        <ArrowLeft />
                        All vendors
                    </Link>
                </Button>

                <section className="grid overflow-hidden rounded-2xl border bg-card md:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="flex flex-col justify-center gap-4 p-6 md:p-9">
                        <p className="flex items-center gap-2 text-sm font-medium text-primary">
                            <Store className="size-4" />
                            Campus vendor
                        </p>
                        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                            {vendor.name}
                        </h1>
                        <p className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="size-4" />
                            {vendor.location}
                        </p>
                        <p className="max-w-2xl whitespace-pre-wrap text-muted-foreground">
                            {vendor.description ||
                                'Browse the available menu from this campus vendor.'}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-sm">
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-3 py-1 font-medium text-amber-700 dark:text-amber-300">
                                <Star className="size-4 fill-current" />
                                {vendor.reviews_avg_rating
                                    ? Number(vendor.reviews_avg_rating).toFixed(
                                          1,
                                      )
                                    : 'New'}
                            </span>
                            <span className="text-muted-foreground">
                                {vendor.reviews_count}{' '}
                                {vendor.reviews_count === 1
                                    ? 'review'
                                    : 'reviews'}
                            </span>
                        </div>
                    </div>
                    {vendor.image_url ? (
                        <img
                            src={vendor.image_url}
                            alt={`${vendor.name} stall`}
                            className="h-56 w-full object-cover md:h-full"
                        />
                    ) : (
                        <div className="flex min-h-48 items-center justify-center bg-muted">
                            <Store className="size-14 text-muted-foreground/60" />
                        </div>
                    )}
                </section>

                <section className="grid gap-5">
                    <div className="flex items-end justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-semibold">
                                Available menu
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {vendor.food_items.length} items currently
                                available
                            </p>
                        </div>
                        {canManageFood && <AddFoodDialog vendor={vendor} />}
                    </div>

                    {vendor.food_items.length > 0 ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {vendor.food_items.map((item) => (
                                <Link
                                    key={item.id}
                                    href={foodDetails.url(item.id)}
                                    className="group overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md"
                                >
                                    {item.image_url ? (
                                        <img
                                            src={item.image_url}
                                            alt={item.name}
                                            loading="lazy"
                                            className="h-40 w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-40 items-center justify-center bg-muted">
                                            <Utensils className="size-9 text-muted-foreground/60" />
                                        </div>
                                    )}
                                    <div className="grid gap-2 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <h3 className="font-semibold group-hover:text-primary">
                                                {item.name}
                                            </h3>
                                            <span className="shrink-0 font-semibold">
                                                ₱{Number(item.price).toFixed(2)}
                                            </span>
                                        </div>
                                        <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
                                            {item.description ||
                                                item.category ||
                                                'See more details and customer reviews.'}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                            No menu items are currently available.
                        </div>
                    )}
                </section>

                <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="rounded-xl border bg-card p-5 md:p-6">
                        <div className="mb-2">
                            <h2 className="text-xl font-semibold">
                                Ratings & reviews
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Feedback from the campus community.
                            </p>
                        </div>
                        {vendor.reviews.length > 0 ? (
                            <div className="divide-y">
                                {vendor.reviews.map((review) => (
                                    <ReviewCard
                                        key={review.id}
                                        review={review}
                                        canRespond={canRespond}
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="py-6 text-sm text-muted-foreground">
                                No reviews yet. Be the first to share feedback.
                            </p>
                        )}
                    </div>

                    <aside className="h-fit rounded-xl border bg-card p-5 md:p-6">
                        {canReview ? (
                            <CreateReviewForm
                                target={{ vendor_id: vendor.id }}
                            />
                        ) : (
                            <div className="grid gap-2">
                                <h3 className="font-semibold">
                                    Have you visited this stall?
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Sign in with a customer account to leave a
                                    rating and review.
                                </p>
                                <Button
                                    asChild
                                    variant="outline"
                                    className="mt-2"
                                >
                                    <Link href={login()}>
                                        Sign in to review
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </aside>
                </section>
            </div>
        </>
    );
}

VendorPage.layout = {
    breadcrumbs,
};
