import { Head, Link, router, useForm } from '@inertiajs/react';
import { MessageSquareText, Pencil, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import {
    foodItem as foodDetails,
    vendor as vendorDetails,
} from '@/actions/App/Http/Controllers/CatalogController';
import {
    destroy as deleteReview,
    index as reviewsIndex,
    update as updateReview,
} from '@/actions/App/Http/Controllers/ReviewController';
import InputError from '@/components/input-error';
import Pagination from '@/components/pagination';
import ReviewCard from '@/components/review-card';
import type { ReviewCardData } from '@/components/review-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Review = ReviewCardData & {
    created_at: string;
    vendor: { id: number; name: string } | null;
    food_item: { id: number; name: string } | null;
    can_edit: boolean;
    can_respond: boolean;
};

type Props = {
    reviews: {
        data: Review[];
        links: { url: string | null; label: string; active: boolean }[];
        total: number;
    };
    canModerate: boolean;
    vendors: { id: number; name: string }[];
    filters: {
        vendor_id: number | null;
    };
};

function ReviewManagementCard({ review }: { review: Review }) {
    const [editing, setEditing] = useState(false);
    const { data, setData, put, processing, errors } = useForm({
        rating: String(review.rating),
        comment: review.comment ?? '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        put(updateReview.url(review.id), {
            preserveScroll: true,
            onSuccess: () => setEditing(false),
        });
    }

    function remove() {
        if (
            window.confirm(
                'Delete this review? This will hide it from public listings.',
            )
        ) {
            router.delete(deleteReview.url(review.id), {
                preserveScroll: true,
            });
        }
    }

    return (
        <article className="grid gap-3 rounded-xl border bg-card p-4 md:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="font-semibold">
                        {review.food_item ? (
                            <Link
                                href={foodDetails.url(review.food_item.id)}
                                className="hover:text-primary"
                            >
                                {review.food_item.name}
                            </Link>
                        ) : review.vendor ? (
                            <Link
                                href={vendorDetails.url(review.vendor.id)}
                                className="hover:text-primary"
                            >
                                {review.vendor.name}
                            </Link>
                        ) : (
                            'Campus food'
                        )}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        By {review.user?.name ?? 'Customer'} ·{' '}
                        {new Date(review.created_at).toLocaleDateString()}
                    </p>
                </div>
                {!editing && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-sm font-medium text-amber-700 dark:text-amber-300">
                        <Star className="size-4 fill-current" />
                        {review.rating}/5
                    </span>
                )}
            </div>

            {editing ? (
                <form onSubmit={submit} className="grid gap-3">
                    <label className="grid gap-2 text-sm font-medium">
                        Rating
                        <Input
                            type="number"
                            min="1"
                            max="5"
                            value={data.rating}
                            onChange={(event) =>
                                setData('rating', event.target.value)
                            }
                            required
                        />
                        <InputError message={errors.rating} />
                    </label>
                    <label className="grid gap-2 text-sm font-medium">
                        Comment
                        <textarea
                            value={data.comment}
                            onChange={(event) =>
                                setData('comment', event.target.value)
                            }
                            maxLength={2000}
                            rows={3}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                        />
                        <InputError message={errors.comment} />
                    </label>
                    <div className="flex gap-2">
                        <Button type="submit" size="sm" disabled={processing}>
                            {processing ? 'Saving...' : 'Save review'}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setEditing(false)}
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            ) : (
                <>
                    <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                        {review.comment || 'No written comment.'}
                    </p>
                    {review.can_edit && (
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setEditing(true)}
                            >
                                <Pencil />
                                Edit
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={remove}
                            >
                                <Trash2 />
                                Delete
                            </Button>
                        </div>
                    )}
                </>
            )}

            <ReviewCard
                review={review}
                canRespond={review.can_respond}
                showReview={false}
            />
        </article>
    );
}

export default function ReviewsIndex({
    reviews,
    canModerate,
    vendors,
    filters,
}: Props) {
    function filterByVendor(vendorId: string) {
        router.get(
            reviewsIndex.url(),
            { vendor_id: vendorId === 'all' ? undefined : vendorId },
            {
                preserveScroll: true,
                preserveState: true,
                replace: true,
            },
        );
    }

    return (
        <>
            <Head title="Reviews & feedback" />

            <div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <header className="grid gap-2">
                        <p className="flex items-center gap-2 text-sm font-medium text-primary">
                            <MessageSquareText className="size-4" />
                            Customer feedback
                        </p>
                        <h1 className="text-3xl font-semibold tracking-tight">
                            Reviews & feedback
                        </h1>
                        <p className="text-muted-foreground">
                            {canModerate
                                ? 'Review and moderate customer feedback across the platform.'
                                : 'Review your contributions or respond to feedback for your assigned stall.'}
                        </p>
                    </header>

                    {canModerate && (
                        <div className="grid w-full gap-2 sm:max-w-xs">
                            <label
                                htmlFor="vendor-filter"
                                className="text-sm font-medium"
                            >
                                Filter by stall/vendor
                            </label>
                            <Select
                                value={String(filters.vendor_id ?? 'all')}
                                onValueChange={filterByVendor}
                            >
                                <SelectTrigger id="vendor-filter">
                                    <SelectValue placeholder="All vendors" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All vendors
                                    </SelectItem>
                                    {vendors.map((vendor) => (
                                        <SelectItem
                                            key={vendor.id}
                                            value={String(vendor.id)}
                                        >
                                            {vendor.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                </div>

                {reviews.data.length > 0 ? (
                    <div className="grid gap-4">
                        {reviews.data.map((review) => (
                            <ReviewManagementCard
                                key={review.id}
                                review={review}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-xl border border-dashed p-10 text-center">
                        <MessageSquareText className="mx-auto size-9 text-muted-foreground" />
                        <h2 className="mt-3 font-semibold">No reviews yet</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Feedback will appear here when it is submitted.
                        </p>
                    </div>
                )}

                <Pagination links={reviews.links} />
            </div>
        </>
    );
}

ReviewsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Reviews & feedback',
            href: reviewsIndex.url(),
        },
    ],
};
