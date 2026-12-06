import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    Eye,
    Filter,
    MoreHorizontal,
    Package,
    Pencil,
    Plus,
    Search,
    Trash2,
    Utensils,
    XCircle,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import type { BreadcrumbItem } from '@/types';

type Vendor = {
    id: number;
    name: string;
};

type FoodItem = {
    id: number;
    vendor_id: number;
    name: string;
    category: string | null;
    price: string | number;
    description: string | null;
    image: string | null;
    is_available: boolean;
    vendor?: Vendor;
};

type PaginatedFoodItems = {
    data: FoodItem[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
};

type FilterData = {
    categories: string[];
    vendors: Vendor[];
};

type Filters = {
    search: string;
    category: string;
    vendor_id: string | number | null;
    availability: string;
};

type Stats = {
    total: number;
    available: number;
    unavailable: number;
};

type AuthUser = {
    id: number;
    name: string;
    email: string;
    roles: string[];
    permissions: string[];
};

type PageProps = {
    auth: {
        user: AuthUser | null;
    };
    foodItems: PaginatedFoodItems;
    filters: Filters;
    filterData: FilterData;
    stats: Stats;
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Food Items',
        href: '/food-items',
    },
];

export default function FoodItemsIndex() {
    const { foodItems, filters, filterData, stats, auth } =
        usePage<PageProps>().props;

    const [search, setSearch] = useState(filters.search ?? '');
    const [category, setCategory] = useState(filters.category ?? '');
    const [vendorId, setVendorId] = useState(
        filters.vendor_id ? String(filters.vendor_id) : '',
    );
    const [availability, setAvailability] = useState(
        filters.availability ?? '',
    );

    const user = auth.user;

    const hasPermission = (permission: string) => {
        return user?.permissions?.includes(permission) ?? false;
    };

    /*
    |--------------------------------------------------------------------------
    | Search & Filters
    |--------------------------------------------------------------------------
    */

    const applyFilters = (event?: FormEvent<HTMLFormElement>) => {
        event?.preventDefault();

        router.get(
            '/food-items',
            {
                search,
                category,
                vendor_id: vendorId,
                availability,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const clearFilters = () => {
        setSearch('');
        setCategory('');
        setVendorId('');
        setAvailability('');

        router.get(
            '/food-items',
            {},
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    /*
    |--------------------------------------------------------------------------
    | Delete
    |--------------------------------------------------------------------------
    */

    const handleDelete = (foodItem: FoodItem) => {
        const confirmed = window.confirm(
            `Are you sure you want to move "${foodItem.name}" to trash?`,
        );

        if (!confirmed) {
            return;
        }

        router.delete(`/food-items/${foodItem.id}`, {
            preserveScroll: true,
        });
    };

    /*
    |--------------------------------------------------------------------------
    | Format Price
    |--------------------------------------------------------------------------
    */

    const formatPrice = (price: string | number) => {
        const numericPrice = Number(price);

        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(numericPrice);
    };

    return (
        <>
            <Head title="Food Items" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* =========================================================
                    HEADER
                ========================================================= */}

                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Food Items
                        </h1>

                        <p className="text-sm text-muted-foreground">
                            Manage food products available from campus vendors.
                        </p>
                    </div>

                    {hasPermission('food.create') && (
                        <Button asChild>
                            <Link href="/food-items/create">
                                <Plus className="mr-2 h-4 w-4" />
                                Add Food Item
                            </Link>
                        </Button>
                    )}
                </div>

                {/* =========================================================
                    STATISTICS
                ========================================================= */}

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border bg-card p-5">
                        <p className="text-sm text-muted-foreground">
                            Total Food Items
                        </p>

                        <p className="mt-2 text-2xl font-semibold">
                            {stats.total}
                        </p>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />

                            <p className="text-sm text-muted-foreground">
                                Available
                            </p>
                        </div>

                        <p className="mt-2 text-2xl font-semibold">
                            {stats.available}
                        </p>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="flex items-center gap-2">
                            <XCircle className="h-4 w-4 text-muted-foreground" />

                            <p className="text-sm text-muted-foreground">
                                Unavailable
                            </p>
                        </div>

                        <p className="mt-2 text-2xl font-semibold">
                            {stats.unavailable}
                        </p>
                    </div>
                </div>

                {/* =========================================================
                    FILTERS
                ========================================================= */}

                <div className="rounded-xl border bg-card p-4">
                    <form
                        onSubmit={applyFilters}
                        className="flex flex-col gap-3"
                    >
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <Filter className="h-4 w-4" />
                            Filters
                        </div>

                        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                            {/* Search */}

                            <div className="relative">
                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                                <Input
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search food items..."
                                    className="pl-9"
                                />
                            </div>

                            {/* Category */}

                            <select
                                value={category}
                                onChange={(event) =>
                                    setCategory(event.target.value)
                                }
                                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="">All Categories</option>

                                {filterData.categories.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>

                            {/* Vendor */}

                            <select
                                value={vendorId}
                                onChange={(event) =>
                                    setVendorId(event.target.value)
                                }
                                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="">All Vendors</option>

                                {filterData.vendors.map((vendor) => (
                                    <option key={vendor.id} value={vendor.id}>
                                        {vendor.name}
                                    </option>
                                ))}
                            </select>

                            {/* Availability */}

                            <select
                                value={availability}
                                onChange={(event) =>
                                    setAvailability(event.target.value)
                                }
                                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="">All Availability</option>

                                <option value="available">Available</option>

                                <option value="unavailable">Unavailable</option>
                            </select>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Button type="submit">Apply Filters</Button>

                            <Button
                                type="button"
                                variant="outline"
                                onClick={clearFilters}
                            >
                                Clear
                            </Button>
                        </div>
                    </form>
                </div>

                {/* =========================================================
                    TABLE
                ========================================================= */}

                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="border-b bg-muted/40">
                                <tr>
                                    <th className="px-4 py-3 text-left font-medium">
                                        Food Item
                                    </th>

                                    <th className="px-4 py-3 text-left font-medium">
                                        Vendor
                                    </th>

                                    <th className="px-4 py-3 text-left font-medium">
                                        Category
                                    </th>

                                    <th className="px-4 py-3 text-left font-medium">
                                        Price
                                    </th>

                                    <th className="px-4 py-3 text-left font-medium">
                                        Status
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {foodItems.data.length > 0 ? (
                                    foodItems.data.map((foodItem) => (
                                        <tr
                                            key={foodItem.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            {/* Food */}

                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                                                        {foodItem.image ? (
                                                            <img
                                                                src={`/storage/${foodItem.image}`}
                                                                alt={
                                                                    foodItem.name
                                                                }
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <UtensilsPlaceholder />
                                                        )}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-medium">
                                                            {foodItem.name}
                                                        </p>

                                                        {foodItem.description && (
                                                            <p className="max-w-xs truncate text-xs text-muted-foreground">
                                                                {
                                                                    foodItem.description
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Vendor */}

                                            <td className="px-4 py-4">
                                                {foodItem.vendor?.name ?? '—'}
                                            </td>

                                            {/* Category */}

                                            <td className="px-4 py-4">
                                                {foodItem.category ? (
                                                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                                                        {foodItem.category}
                                                    </span>
                                                ) : (
                                                    '—'
                                                )}
                                            </td>

                                            {/* Price */}

                                            <td className="px-4 py-4 font-medium">
                                                {formatPrice(foodItem.price)}
                                            </td>

                                            {/* Status */}

                                            <td className="px-4 py-4">
                                                {foodItem.is_available ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                        Available
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                                                        <XCircle className="h-3.5 w-3.5" />
                                                        Unavailable
                                                    </span>
                                                )}
                                            </td>

                                            {/* Actions */}

                                            <td className="px-4 py-4 text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                        >
                                                            <MoreHorizontal className="h-4 w-4" />

                                                            <span className="sr-only">
                                                                Open actions
                                                            </span>
                                                        </Button>
                                                    </DropdownMenuTrigger>

                                                    <DropdownMenuContent align="end">
                                                        {hasPermission(
                                                            'food.view_details',
                                                        ) && (
                                                            <DropdownMenuItem
                                                                asChild
                                                            >
                                                                <Link
                                                                    href={`/food-items/${foodItem.id}`}
                                                                >
                                                                    <Eye className="mr-2 h-4 w-4" />
                                                                    View
                                                                </Link>
                                                            </DropdownMenuItem>
                                                        )}

                                                        {hasPermission(
                                                            'food.edit',
                                                        ) && (
                                                            <DropdownMenuItem
                                                                asChild
                                                            >
                                                                <Link
                                                                    href={`/food-items/${foodItem.id}/edit`}
                                                                >
                                                                    <Pencil className="mr-2 h-4 w-4" />
                                                                    Edit
                                                                </Link>
                                                            </DropdownMenuItem>
                                                        )}

                                                        {hasPermission(
                                                            'food.delete',
                                                        ) && (
                                                            <>
                                                                <DropdownMenuSeparator />

                                                                <DropdownMenuItem
                                                                    className="text-destructive focus:text-destructive"
                                                                    onClick={() =>
                                                                        handleDelete(
                                                                            foodItem,
                                                                        )
                                                                    }
                                                                >
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    Move to
                                                                    Trash
                                                                </DropdownMenuItem>
                                                            </>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-12 text-center"
                                        >
                                            <div className="flex flex-col items-center gap-2">
                                                <Package className="h-10 w-10 text-muted-foreground/50" />

                                                <p className="font-medium">
                                                    No food items found
                                                </p>

                                                <p className="text-sm text-muted-foreground">
                                                    Try changing your search or
                                                    filters.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* =====================================================
                        PAGINATION
                    ===================================================== */}

                    {foodItems.last_page > 1 && (
                        <div className="flex flex-col gap-3 border-t px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-muted-foreground">
                                Showing{' '}
                                <span className="font-medium text-foreground">
                                    {foodItems.from ?? 0}
                                </span>{' '}
                                to{' '}
                                <span className="font-medium text-foreground">
                                    {foodItems.to ?? 0}
                                </span>{' '}
                                of{' '}
                                <span className="font-medium text-foreground">
                                    {foodItems.total}
                                </span>{' '}
                                food items
                            </p>

                            <div className="flex flex-wrap gap-1">
                                {foodItems.links.map((link, index) => (
                                    <Button
                                        key={`${link.label}-${index}`}
                                        variant={
                                            link.active ? 'default' : 'outline'
                                        }
                                        size="sm"
                                        disabled={!link.url}
                                        asChild={!!link.url}
                                    >
                                        {link.url ? (
                                            <Link href={link.url}>
                                                <span
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            </Link>
                                        ) : (
                                            <span
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                            />
                                        )}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

FoodItemsIndex.layout = {
    breadcrumbs,
};

/*
|--------------------------------------------------------------------------
| Empty Image Placeholder
|--------------------------------------------------------------------------
*/

function UtensilsPlaceholder() {
    return (
        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <Utensils className="h-4 w-4" />
        </div>
    );
}
