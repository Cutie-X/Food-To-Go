import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, RotateCcw, Search, Trash2 } from 'lucide-react';
import type { FormEvent} from 'react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface VendorUser {
    id: number;
    name: string;
    email: string;
}

interface DeletedVendor {
    id: number;
    name: string;
    location: string;
    description: string | null;
    image: string | null;
    is_active: boolean;
    deleted_at: string;
    user: VendorUser | null;
}

interface PaginatedVendors {
    data: DeletedVendor[];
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
}

interface PageProps extends Record<string, unknown> {
    vendors: PaginatedVendors;
    filters: {
        search?: string;
    };
    auth: {
        user: {
            permissions: string[];
        };
    };
}

export default function DeletedVendors() {
    const { vendors, filters, auth } = usePage<PageProps>().props;

    const [search, setSearch] = useState(filters.search ?? '');

    const permissions = auth.user.permissions ?? [];

    const hasPermission = (permission: string) =>
        permissions.includes(permission);

    const canRestore = hasPermission('vendors.restore');
    const canForceDelete = hasPermission('vendors.force_delete');

    const handleSearch = (event: FormEvent) => {
        event.preventDefault();

        router.get(
            '/vendors/deleted',
            {
                search: search || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleRestore = (id: number) => {
        if (!canRestore) {
            return;
        }

        if (
            !window.confirm(
                'Are you sure you want to restore this vendor?',
            )
        ) {
            return;
        }

        router.patch(
            `/vendors/${id}/restore`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const handleForceDelete = (id: number) => {
        if (!canForceDelete) {
            return;
        }

        if (
            !window.confirm(
                'This will permanently delete the vendor and its image. This action cannot be undone. Continue?',
            )
        ) {
            return;
        }

        router.delete(`/vendors/${id}/force-delete`, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Deleted Vendors" />

            <div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 border-b pb-6 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-red-500/10">
                                <Trash2 className="size-4 text-red-500" />
                            </div>

                            <span className="text-sm font-medium text-muted-foreground">
                                Vendor Management
                            </span>
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                            Deleted Vendors
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage vendors that have been moved to the trash.
                        </p>
                    </div>

                    <Button
                        asChild
                        variant="outline"
                        className="w-full sm:w-auto"
                    >
                        <Link href="/vendors">
                            <ArrowLeft />
                            Back to Vendors
                        </Link>
                    </Button>
                </div>

                {/* Search */}
                <form
                    onSubmit={handleSearch}
                    className="flex w-full flex-col gap-2 sm:flex-row"
                >
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                        <Input
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search deleted vendors..."
                            className="h-10 pl-9"
                        />
                    </div>

                    <Button
                        type="submit"
                        className="h-10 w-full sm:w-auto"
                    >
                        Search
                    </Button>
                </form>

                {/* Vendor List */}
                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    {vendors.data.length === 0 ? (
                        <div className="flex min-h-72 flex-col items-center justify-center gap-4 p-6 text-center">
                            <div className="flex size-14 items-center justify-center rounded-full bg-muted">
                                <Trash2 className="size-6 text-muted-foreground" />
                            </div>

                            <div>
                                <h2 className="font-semibold">
                                    No deleted vendors found
                                </h2>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Vendors moved to the trash will appear
                                    here.
                                </p>
                            </div>

                            <Button asChild variant="outline" size="sm">
                                <Link href="/vendors">
                                    <ArrowLeft />
                                    Return to Vendors
                                </Link>
                            </Button>
                        </div>
                    ) : (
                        <>
                            {/* Desktop Table */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-sm">
                                    <thead className="border-b bg-muted/40">
                                        <tr>
                                            <th className="px-5 py-3 text-left font-medium">
                                                Vendor
                                            </th>

                                            <th className="px-5 py-3 text-left font-medium">
                                                Administrator
                                            </th>

                                            <th className="px-5 py-3 text-left font-medium">
                                                Location
                                            </th>

                                            <th className="px-5 py-3 text-left font-medium">
                                                Deleted
                                            </th>

                                            <th className="px-5 py-3 text-right font-medium">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y">
                                        {vendors.data.map((vendor) => (
                                            <tr
                                                key={vendor.id}
                                                className="transition-colors hover:bg-muted/30"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                                                            {vendor.image ? (
                                                                <img
                                                                    src={`/storage/${vendor.image}`}
                                                                    alt={
                                                                        vendor.name
                                                                    }
                                                                    className="size-full object-cover"
                                                                />
                                                            ) : (
                                                                <Trash2 className="size-4 text-muted-foreground" />
                                                            )}
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="truncate font-medium">
                                                                {vendor.name}
                                                            </p>

                                                            <p className="text-xs text-muted-foreground">
                                                                Vendor #
                                                                {vendor.id}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    {vendor.user ? (
                                                        <div>
                                                            <p className="font-medium">
                                                                {
                                                                    vendor.user
                                                                        .name
                                                                }
                                                            </p>

                                                            <p className="text-xs text-muted-foreground">
                                                                {
                                                                    vendor.user
                                                                        .email
                                                                }
                                                            </p>
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted-foreground">
                                                            No administrator
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-muted-foreground">
                                                    {vendor.location}
                                                </td>

                                                <td className="px-5 py-4 text-muted-foreground">
                                                    {new Date(
                                                        vendor.deleted_at,
                                                    ).toLocaleString()}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        {canRestore && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    handleRestore(
                                                                        vendor.id,
                                                                    )
                                                                }
                                                            >
                                                                <RotateCcw />
                                                                Restore
                                                            </Button>
                                                        )}

                                                        {canForceDelete && (
                                                            <Button
                                                                variant="destructive"
                                                                size="sm"
                                                                onClick={() =>
                                                                    handleForceDelete(
                                                                        vendor.id,
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 />
                                                                Delete
                                                                Permanently
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Cards */}
                            <div className="divide-y md:hidden">
                                {vendors.data.map((vendor) => (
                                    <div
                                        key={vendor.id}
                                        className="space-y-4 p-4"
                                    >
                                        <div className="flex gap-3">
                                            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                                                {vendor.image ? (
                                                    <img
                                                        src={`/storage/${vendor.image}`}
                                                        alt={vendor.name}
                                                        className="size-full object-cover"
                                                    />
                                                ) : (
                                                    <Trash2 className="size-5 text-muted-foreground" />
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <h3 className="truncate font-semibold">
                                                    {vendor.name}
                                                </h3>

                                                <p className="text-sm text-muted-foreground">
                                                    {vendor.location}
                                                </p>

                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    Deleted{' '}
                                                    {new Date(
                                                        vendor.deleted_at,
                                                    ).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>

                                        {vendor.user && (
                                            <div className="rounded-lg bg-muted/40 p-3">
                                                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                                    Administrator
                                                </p>

                                                <p className="mt-1 font-medium">
                                                    {vendor.user.name}
                                                </p>

                                                <p className="text-xs text-muted-foreground">
                                                    {vendor.user.email}
                                                </p>
                                            </div>
                                        )}

                                        <div className="flex flex-col gap-2 sm:flex-row">
                                            {canRestore && (
                                                <Button
                                                    variant="outline"
                                                    className="w-full"
                                                    onClick={() =>
                                                        handleRestore(
                                                            vendor.id,
                                                        )
                                                    }
                                                >
                                                    <RotateCcw />
                                                    Restore
                                                </Button>
                                            )}

                                            {canForceDelete && (
                                                <Button
                                                    variant="destructive"
                                                    className="w-full"
                                                    onClick={() =>
                                                        handleForceDelete(
                                                            vendor.id,
                                                        )
                                                    }
                                                >
                                                    <Trash2 />
                                                    Delete Permanently
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* Pagination */}
                {vendors.last_page > 1 && (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                        {vendors.links.map((link, index) => {
                            if (!link.url) {
                                return (
                                    <Button
                                        key={index}
                                        variant="outline"
                                        size="sm"
                                        disabled
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                );
                            }

                            return (
                                <Button
                                    key={index}
                                    asChild
                                    variant={
                                        link.active ? 'default' : 'outline'
                                    }
                                    size="sm"
                                >
                                    <Link href={link.url}>
                                        <span
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    </Link>
                                </Button>
                            );
                        })}
                    </div>
                )}

                {/* Result Count */}
                {vendors.total > 0 && (
                    <p className="text-center text-xs text-muted-foreground">
                        Showing {vendors.from}–{vendors.to} of {vendors.total}{' '}
                        deleted vendors
                    </p>
                )}
            </div>
        </>
    );
}