import { Head, Link, router } from '@inertiajs/react';
import { MapPin, Search, Star, Store } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import {
    vendors as browseVendors,
    vendor as vendorDetails,
} from '@/actions/App/Http/Controllers/CatalogController';
import Pagination from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Browse Vendors',
        href: browseVendors.url(),
    },
];

type VendorCard = {
    id: number;
    name: string;
    location: string;
    description: string | null;
    image_url: string | null;
    reviews_avg_rating: number | null;
    reviews_count: number;
    available_food_items_count: number;
};

type Props = {
    vendors: {
        data: VendorCard[];
        links: { url: string | null; label: string; active: boolean }[];
        total: number;
    };
    filters: { search: string };
};

export default function VendorsPage({ vendors, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(
            browseVendors.url(),
            { search: search || undefined },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    return (
        <>
            <Head title="Campus vendors" />
            <section className="border-b bg-muted/30">
                <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 md:py-14 lg:grid-cols-[1fr_auto] lg:items-end lg:px-8">
                    <div className="max-w-2xl">
                        <p className="mb-3 flex items-center gap-2 text-sm font-medium text-primary">
                            <Store className="size-4" />
                            Campus food directory
                        </p>
                        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                            Find your next favorite stall.
                        </h1>
                        <p className="mt-3 text-muted-foreground">
                            Explore active campus vendors, check their
                            locations, and browse the food they have available.
                        </p>
                    </div>

                    <form
                        onSubmit={submit}
                        className="flex w-full gap-2 lg:w-[26rem]"
                    >
                        <div className="relative flex-1">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search vendors or locations"
                                aria-label="Search vendors or locations"
                                className="pl-9"
                            />
                        </div>
                        <Button type="submit">Search</Button>
                    </form>
                </div>
            </section>

            <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold">
                            Vendors
                            <span className="ml-2 text-sm font-normal text-muted-foreground">
                                {vendors.total} available
                            </span>
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Select a stall to view its menu and reviews.
                        </p>
                    </div>
                </div>

                {vendors.data.length > 0 ? (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {vendors.data.map((vendor) => (
                            <article
                                key={vendor.id}
                                className="overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md"
                            >
                                <Link
                                    href={vendorDetails.url(vendor.id)}
                                    className="group block"
                                >
                                    {vendor.image_url ? (
                                        <img
                                            src={vendor.image_url}
                                            alt={`${vendor.name} stall`}
                                            loading="lazy"
                                            className="h-44 w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-44 items-center justify-center bg-muted">
                                            <Store className="size-12 text-muted-foreground/60" />
                                        </div>
                                    )}
                                    <div className="grid gap-3 p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <h3 className="text-lg font-semibold group-hover:text-primary">
                                                {vendor.name}
                                            </h3>
                                            <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2 py-1 text-sm font-medium text-amber-700 dark:text-amber-300">
                                                <Star className="size-3.5 fill-current" />
                                                {vendor.reviews_avg_rating
                                                    ? Number(
                                                          vendor.reviews_avg_rating,
                                                      ).toFixed(1)
                                                    : 'New'}
                                            </span>
                                        </div>
                                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <MapPin className="size-4 shrink-0" />
                                            {vendor.location}
                                        </p>
                                        <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
                                            {vendor.description ||
                                                'Explore this campus vendor and see their available menu.'}
                                        </p>
                                        <div className="flex items-center justify-between border-t pt-3 text-sm text-muted-foreground">
                                            <span>
                                                {
                                                    vendor.available_food_items_count
                                                }{' '}
                                                menu items
                                            </span>
                                            <span>
                                                {vendor.reviews_count}{' '}
                                                {vendor.reviews_count === 1
                                                    ? 'review'
                                                    : 'reviews'}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-xl border border-dashed px-6 py-14 text-center">
                        <Store className="mx-auto size-9 text-muted-foreground" />
                        <h3 className="mt-3 font-semibold">No vendors found</h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Try another search, or check back later for active
                            campus vendors.
                        </p>
                    </div>
                )}

                <Pagination links={vendors.links} />
            </section>
        </>
    );
}

VendorsPage.layout = {
    breadcrumbs,
};
