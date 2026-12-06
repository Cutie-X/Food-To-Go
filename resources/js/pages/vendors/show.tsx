import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, MapPin, Pencil, Store, UserRound } from 'lucide-react';

import { edit, index } from '@/actions/App/Http/Controllers/VendorController';
import { Button } from '@/components/ui/button';

type Vendor = {
    id: number;
    name: string;
    location: string;
    description: string | null;
    image: string | null;
    is_active: boolean;
    user: { name: string; email: string } | null;
    food_items: {
        id: number;
        name: string;
        price: string | number;
        is_available: boolean;
    }[];
    reviews: {
        id: number;
        rating: number;
        comment: string | null;
        user: { name: string } | null;
    }[];
};

export default function ShowVendor({ vendor }: { vendor: Vendor }) {
    const { auth } = usePage<{
        auth: { user: { permissions: string[] } };
    }>().props;

    return (
        <>
            <Head title={vendor.name} />
            <div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                            <Store className="size-5 text-primary" />
                            Vendor
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            {vendor.name}
                        </h1>
                        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="size-4" />
                            {vendor.location}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button asChild variant="outline">
                            <Link href={index.url()}>
                                <ArrowLeft />
                                Back to Vendors
                            </Link>
                        </Button>
                        {auth.user.permissions.includes('vendors.edit') && (
                            <Button asChild>
                                <Link href={edit.url(vendor)}>
                                    <Pencil />
                                    Edit Vendor
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
                <div className="grid gap-6 lg:grid-cols-3">
                    <section className="rounded-xl border bg-card p-5 lg:col-span-2">
                        <h2 className="font-semibold">About</h2>
                        <p className="mt-3 text-sm whitespace-pre-wrap text-muted-foreground">
                            {vendor.description || 'No description provided.'}
                        </p>
                        <h2 className="mt-6 font-semibold">Food items</h2>
                        <div className="mt-3 divide-y">
                            {vendor.food_items.length ? (
                                vendor.food_items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between py-3 text-sm"
                                    >
                                        <span>{item.name}</span>
                                        <span className="text-muted-foreground">
                                            ₱{Number(item.price).toFixed(2)} ·{' '}
                                            {item.is_available
                                                ? 'Available'
                                                : 'Unavailable'}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="py-3 text-sm text-muted-foreground">
                                    No food items yet.
                                </p>
                            )}
                        </div>
                    </section>
                    <aside className="rounded-xl border bg-card p-5">
                        <h2 className="font-semibold">Status</h2>
                        <p className="mt-2 text-sm font-medium">
                            {vendor.is_active ? 'Active' : 'Inactive'}
                        </p>
                        <h2 className="mt-6 flex items-center gap-2 font-semibold">
                            <UserRound className="size-4" />
                            Administrator
                        </h2>
                        <p className="mt-2 text-sm">
                            {vendor.user?.name || 'Not assigned'}
                        </p>
                        {vendor.user && (
                            <p className="text-sm text-muted-foreground">
                                {vendor.user.email}
                            </p>
                        )}
                    </aside>
                </div>
            </div>
        </>
    );
}
