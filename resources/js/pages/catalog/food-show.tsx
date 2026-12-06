import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, MapPin, Star, Utensils } from 'lucide-react';

import {
    food as browseFood,
    vendor as vendorDetails,
} from '@/actions/App/Http/Controllers/CatalogController';
import CreateReviewForm from '@/components/create-review-form';
import ReviewCard from '@/components/review-card';
import type { ReviewCardData } from '@/components/review-card';
import { Button } from '@/components/ui/button';
import { login } from '@/routes';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Food Details',
        href: browseFood.url(),
    },
];

type FoodItemDetails = {
    id: number;
    name: string;
    category: string | null;
    price: string | number;
    description: string | null;
    image_url: string | null;
    reviews_avg_rating: number | null;
    reviews_count: number;
    vendor: { id: number; name: string; location: string };
    reviews: ReviewCardData[];
};

export default function FoodItemPage({
    foodItem,
    canReview,
    canRespond,
}: {
    foodItem: FoodItemDetails;
    canReview: boolean;
    canRespond: boolean;
}) {
    return (
        <>
            <Head title={foodItem.name} />
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:px-8">
                <Button asChild variant="ghost" className="w-fit px-0">
                    <Link href={browseFood()}>
                        <ArrowLeft />
                        Back to menu
                    </Link>
                </Button>

                <section className="grid overflow-hidden rounded-2xl border bg-card md:grid-cols-2">
                    {foodItem.image_url ? (
                        <img
                            src={foodItem.image_url}
                            alt={foodItem.name}
                            className="h-64 w-full object-cover md:h-full md:min-h-96"
                        />
                    ) : (
                        <div className="flex min-h-64 items-center justify-center bg-muted md:min-h-96">
                            <Utensils className="size-16 text-muted-foreground/60" />
                        </div>
                    )}
                    <div className="flex flex-col justify-center gap-4 p-6 md:p-9">
                        <span className="w-fit rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground">
                            {foodItem.category || 'Menu item'}
                        </span>
                        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                            {foodItem.name}
                        </h1>
                        <span className="text-2xl font-semibold text-primary">
                            ₱{Number(foodItem.price).toFixed(2)}
                        </span>
                        <Link
                            href={vendorDetails.url(foodItem.vendor.id)}
                            className="flex items-start gap-2 text-sm text-muted-foreground hover:text-foreground"
                        >
                            <MapPin className="mt-0.5 size-4 shrink-0" />
                            <span>
                                <span className="font-medium text-foreground">
                                    {foodItem.vendor.name}
                                </span>
                                <br />
                                {foodItem.vendor.location}
                            </span>
                        </Link>
                        <p className="whitespace-pre-wrap text-muted-foreground">
                            {foodItem.description ||
                                'No additional description is available.'}
                        </p>
                        <div className="flex items-center gap-2 text-sm">
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-3 py-1 font-medium text-amber-700 dark:text-amber-300">
                                <Star className="size-4 fill-current" />
                                {foodItem.reviews_avg_rating
                                    ? Number(
                                          foodItem.reviews_avg_rating,
                                      ).toFixed(1)
                                    : 'New'}
                            </span>
                            <span className="text-muted-foreground">
                                {foodItem.reviews_count} reviews
                            </span>
                        </div>
                    </div>
                </section>

                <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="rounded-xl border bg-card p-5 md:p-6">
                        <div className="mb-2">
                            <h2 className="text-xl font-semibold">
                                Ratings & reviews
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Recent feedback about this menu item.
                            </p>
                        </div>
                        {foodItem.reviews.length > 0 ? (
                            <div className="divide-y">
                                {foodItem.reviews.map((review) => (
                                    <ReviewCard
                                        key={review.id}
                                        review={review}
                                        canRespond={canRespond}
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="py-6 text-sm text-muted-foreground">
                                No reviews yet. Share your experience.
                            </p>
                        )}
                    </div>

                    <aside className="h-fit rounded-xl border bg-card p-5 md:p-6">
                        {canReview ? (
                            <CreateReviewForm
                                target={{ food_item_id: foodItem.id }}
                            />
                        ) : (
                            <div className="grid gap-2">
                                <h3 className="font-semibold">
                                    Tried this menu item?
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

FoodItemPage.layout = {
    breadcrumbs,
};
