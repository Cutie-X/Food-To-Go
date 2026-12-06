import { Head, Link, router } from '@inertiajs/react';
import { Search, Star, Utensils } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import {
    food as browseFood,
    foodItem as foodDetails,
    vendors as browseVendors,
} from '@/actions/App/Http/Controllers/CatalogController';
import Pagination from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Find Food',
        href: browseFood.url(),
    },
];

type VendorOption = { id: number; name: string };

type FoodItemCard = {
    id: number;
    name: string;
    category: string | null;
    price: string | number;
    description: string | null;
    image_url: string | null;
    vendor: VendorOption;
    reviews_avg_rating: number | null;
    reviews_count: number;
};

type Props = {
    foodItems: {
        data: FoodItemCard[];
        links: { url: string | null; label: string; active: boolean }[];
        total: number;
    };
    filters: {
        search: string;
        category: string;
        vendor_id: number | string | null;
        min_price: number | string;
        max_price: number | string;
    };
    filterData: { categories: string[]; vendors: VendorOption[] };
};

export default function FoodDirectory({
    foodItems,
    filters,
    filterData,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [category, setCategory] = useState(filters.category);
    const [vendorId, setVendorId] = useState(
        filters.vendor_id ? String(filters.vendor_id) : '',
    );
    const [minPrice, setMinPrice] = useState(String(filters.min_price ?? ''));
    const [maxPrice, setMaxPrice] = useState(String(filters.max_price ?? ''));

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(
            browseFood.url(),
            {
                search: search || undefined,
                category: category || undefined,
                vendor_id: vendorId || undefined,
                min_price: minPrice || undefined,
                max_price: maxPrice || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    function clearFilters() {
        setSearch('');
        setCategory('');
        setVendorId('');
        setMinPrice('');
        setMaxPrice('');
        router.get(browseFood.url(), {}, { preserveState: true });
    }

    return (
        <>
            <Head title="Find food" />
            <section className="border-b bg-muted/30">
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
                    <p className="mb-3 flex items-center gap-2 text-sm font-medium text-primary">
                        <Utensils className="size-4" />
                        Campus menu
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                        Find something good to eat.
                    </h1>
                    <p className="mt-3 max-w-2xl text-muted-foreground">
                        Search available food across campus and narrow the menu
                        by vendor, category, and price.
                    </p>
                </div>
            </section>

            <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:px-8">
                <form
                    onSubmit={submit}
                    className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-2 lg:grid-cols-6"
                >
                    <div className="relative md:col-span-2 lg:col-span-2">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Food, description, or vendor"
                            aria-label="Search food"
                            className="pl-9"
                        />
                    </div>
                    <select
                        value={category}
                        onChange={(event) => setCategory(event.target.value)}
                        aria-label="Filter by category"
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="">All categories</option>
                        {filterData.categories.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                    <select
                        value={vendorId}
                        onChange={(event) => setVendorId(event.target.value)}
                        aria-label="Filter by vendor"
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="">All vendors</option>
                        {filterData.vendors.map((vendor) => (
                            <option key={vendor.id} value={vendor.id}>
                                {vendor.name}
                            </option>
                        ))}
                    </select>
                    <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={minPrice}
                        onChange={(event) => setMinPrice(event.target.value)}
                        placeholder="Min ₱"
                        aria-label="Minimum price"
                    />
                    <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={maxPrice}
                        onChange={(event) => setMaxPrice(event.target.value)}
                        placeholder="Max ₱"
                        aria-label="Maximum price"
                    />
                    <div className="flex gap-2 md:col-span-2 lg:col-span-6">
                        <Button type="submit">
                            <Search />
                            Apply filters
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={clearFilters}
                        >
                            Clear
                        </Button>
                    </div>
                </form>

                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold">
                        Available menu
                        <span className="ml-2 text-sm font-normal text-muted-foreground">
                            {foodItems.total} items
                        </span>
                    </h2>
                    <Button asChild variant="outline" size="sm">
                        <Link href={browseVendors()}>Browse vendors</Link>
                    </Button>
                </div>

                {foodItems.data.length > 0 ? (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {foodItems.data.map((item) => (
                            <article
                                key={item.id}
                                className="overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md"
                            >
                                <Link
                                    href={foodDetails.url(item.id)}
                                    className="group block"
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
                                            <Utensils className="size-10 text-muted-foreground/60" />
                                        </div>
                                    )}
                                    <div className="grid gap-2 p-4">
                                        <div className="flex items-start justify-between gap-2">
                                            <h3 className="font-semibold group-hover:text-primary">
                                                {item.name}
                                            </h3>
                                            <span className="shrink-0 font-semibold">
                                                ₱{Number(item.price).toFixed(2)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            {item.vendor.name}
                                        </p>
                                        <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
                                            {item.description ||
                                                item.category ||
                                                'View the menu item for details.'}
                                        </p>
                                        <div className="flex items-center justify-between border-t pt-2 text-xs text-muted-foreground">
                                            <span className="rounded-full bg-muted px-2 py-1">
                                                {item.category || 'Menu item'}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Star className="size-3.5 fill-amber-500 text-amber-500" />
                                                {item.reviews_avg_rating
                                                    ? Number(
                                                          item.reviews_avg_rating,
                                                      ).toFixed(1)
                                                    : 'New'}
                                                <span>
                                                    ({item.reviews_count})
                                                </span>
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-xl border border-dashed px-6 py-14 text-center">
                        <Utensils className="mx-auto size-9 text-muted-foreground" />
                        <h3 className="mt-3 font-semibold">
                            No matching food found
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Adjust your search or filters to see more menu
                            items.
                        </p>
                    </div>
                )}

                <Pagination links={foodItems.links} />
            </section>
        </>
    );
}

FoodDirectory.layout = {
    breadcrumbs,
};
