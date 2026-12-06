import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Mail,
    MapPin,
    Pencil,
    Plus,
    Search,
    Store,
    Trash2,
    UserX,
} from 'lucide-react';
import { useState } from 'react';

import { edit as editVendor } from '@/actions/App/Http/Controllers/VendorController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface EligibleAdministrator {
    id: number;
    name: string;
    email: string;
}

interface Vendor {
    id: number;
    user_id: number | null;
    name: string;
    location: string;
    description: string | null;
    image: string | null;
    is_active: boolean;
    created_at: string;
    user: EligibleAdministrator | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedVendors {
    data: Vendor[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}

interface Props extends Record<string, unknown> {
    vendors: PaginatedVendors;
    isManagingOwnVendor: boolean;
    filters: {
        search?: string;
    };
    stats: {
        total: number;
        active: number;
        inactive: number;
    };
}

interface AuthProps {
    user: {
        permissions: string[];
    };
}

export default function Index({
    vendors,
    isManagingOwnVendor,
    filters,
    stats,
}: Props) {
    const { auth } = usePage<{ auth: AuthProps }>().props;

    const [search, setSearch] = useState(filters.search ?? '');
    const [vendorToDelete, setVendorToDelete] = useState<Vendor | null>(null);
    const [deleting, setDeleting] = useState(false);

    const permissions = auth.user.permissions ?? [];

    const hasPermission = (permission: string) =>
        permissions.includes(permission);

    const canCreate = hasPermission('vendors.create');
    const canEdit = hasPermission('vendors.edit');
    const canDelete = hasPermission('vendors.delete');
    const canViewDeleted = hasPermission('vendors.view_deleted');

    const handleSearch = (value: string) => {
        setSearch(value);

        router.get(
            '/vendors',
            {
                search: value || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleDelete = () => {
        if (!vendorToDelete || !canDelete) {
            return;
        }

        setDeleting(true);

        router.delete(`/vendors/${vendorToDelete.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setVendorToDelete(null);
            },
        });
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((part) => part.charAt(0))
            .join('')
            .slice(0, 2)
            .toUpperCase();
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    return (
        <>
            <Head title="Vendor Management" />

            <div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                            <Store className="size-4" />
                            <span>
                                {isManagingOwnVendor
                                    ? 'My Stall'
                                    : 'Administration'}
                            </span>
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                            {isManagingOwnVendor
                                ? 'My Stall'
                                : 'Vendor Management'}
                        </h1>

                        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                            {isManagingOwnVendor
                                ? 'View and manage your assigned stall.'
                                : 'Manage food vendors, vendor administrators, and vendor account status.'}
                        </p>
                    </div>

                    {!isManagingOwnVendor && (
                        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                            {canViewDeleted && (
                                <Button
                                    asChild
                                    variant="outline"
                                    size="lg"
                                    className="w-full sm:w-auto"
                                >
                                    <Link href="/vendors/deleted">
                                        <Trash2 />
                                        Trash
                                    </Link>
                                </Button>
                            )}

                            {canCreate && (
                                <Button
                                    asChild
                                    size="lg"
                                    className="w-full sm:w-auto"
                                >
                                    <Link href="/vendors/create">
                                        <Plus />
                                        Add Vendor
                                    </Link>
                                </Button>
                            )}
                        </div>
                    )}
                </div>

                {!isManagingOwnVendor && (
                    <div className="grid gap-4 sm:grid-cols-3">
                        {/* Total */}
                        <div className="group rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Vendors
                                    </p>

                                    <p className="mt-2 text-3xl font-semibold tracking-tight">
                                        {stats.total}
                                    </p>
                                </div>

                                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105">
                                    <Store className="size-5" />
                                </div>
                            </div>
                        </div>

                        {/* Active */}
                        <div className="group rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Active Vendors
                                    </p>

                                    <p className="mt-2 text-3xl font-semibold tracking-tight">
                                        {stats.active}
                                    </p>
                                </div>

                                <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                    <CheckCircle2 className="size-5" />
                                </div>
                            </div>
                        </div>

                        {/* Inactive */}
                        <div className="group rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Inactive Vendors
                                    </p>

                                    <p className="mt-2 text-3xl font-semibold tracking-tight">
                                        {stats.inactive}
                                    </p>
                                </div>

                                <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                    <UserX className="size-5" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {isManagingOwnVendor ? (
                    vendors.data.length > 0 ? (
                        vendors.data.map((vendor) => (
                            <section
                                key={vendor.id}
                                className="grid gap-5 rounded-xl border bg-card p-5 shadow-sm sm:grid-cols-[1fr_auto] sm:items-center md:p-6"
                            >
                                <div className="flex min-w-0 items-start gap-4">
                                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-lg font-semibold text-primary">
                                        {getInitials(vendor.name)}
                                    </div>
                                    <div className="grid min-w-0 gap-2">
                                        <h2 className="truncate text-xl font-semibold">
                                            {vendor.name}
                                        </h2>
                                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <MapPin className="size-4 shrink-0" />
                                            {vendor.location}
                                        </p>
                                        {vendor.description && (
                                            <p className="text-sm text-muted-foreground">
                                                {vendor.description}
                                            </p>
                                        )}
                                        <span
                                            className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                                                vendor.is_active
                                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                            }`}
                                        >
                                            <span
                                                className={`size-1.5 rounded-full ${
                                                    vendor.is_active
                                                        ? 'bg-emerald-500'
                                                        : 'bg-amber-500'
                                                }`}
                                            />
                                            {vendor.is_active
                                                ? 'Active'
                                                : 'Inactive'}
                                        </span>
                                    </div>
                                </div>
                                {canEdit && (
                                    <Button
                                        asChild
                                        className="w-full sm:w-auto"
                                    >
                                        <Link href={editVendor.url(vendor.id)}>
                                            <Pencil />
                                            Edit stall
                                        </Link>
                                    </Button>
                                )}
                            </section>
                        ))
                    ) : (
                        <div className="rounded-xl border border-dashed p-10 text-center">
                            <Store className="mx-auto size-9 text-muted-foreground" />
                            <h2 className="mt-3 font-semibold">
                                No stall assigned
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Contact an administrator to have a stall
                                assigned to your account.
                            </p>
                        </div>
                    )
                ) : (
                    /* Vendor Table */
                    <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                        <div className="flex flex-col gap-4 border-b p-4 md:flex-row md:items-center md:justify-between md:p-5">
                            <div>
                                <h2 className="font-semibold">All Vendors</h2>

                                <p className="text-sm text-muted-foreground">
                                    {vendors.total} registered vendor
                                    {vendors.total !== 1 ? 's' : ''}
                                </p>
                            </div>

                            <div className="relative w-full md:max-w-sm">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                <Input
                                    value={search}
                                    onChange={(event) =>
                                        handleSearch(event.target.value)
                                    }
                                    placeholder="Search vendors..."
                                    className="pl-9"
                                />
                            </div>
                        </div>

                        {vendors.data.length > 0 ? (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[900px]">
                                        <thead>
                                            <tr className="border-b bg-muted/30 text-left text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                                <th className="px-5 py-3.5">
                                                    Vendor
                                                </th>

                                                <th className="px-5 py-3.5">
                                                    Location
                                                </th>

                                                <th className="px-5 py-3.5">
                                                    Administrator
                                                </th>

                                                <th className="px-5 py-3.5">
                                                    Status
                                                </th>

                                                <th className="px-5 py-3.5">
                                                    Created
                                                </th>

                                                <th className="px-5 py-3.5 text-right">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y">
                                            {vendors.data.map((vendor) => (
                                                <tr
                                                    key={vendor.id}
                                                    className="group transition-colors hover:bg-muted/30"
                                                >
                                                    {/* Vendor */}
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
                                                                {getInitials(
                                                                    vendor.name,
                                                                )}
                                                            </div>

                                                            <div className="min-w-0">
                                                                <p className="truncate font-medium">
                                                                    {
                                                                        vendor.name
                                                                    }
                                                                </p>

                                                                <p className="text-xs text-muted-foreground">
                                                                    ID #
                                                                    {vendor.id}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Location */}
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                            <MapPin className="size-4 shrink-0" />

                                                            <span>
                                                                {
                                                                    vendor.location
                                                                }
                                                            </span>
                                                        </div>
                                                    </td>

                                                    {/* Administrator */}
                                                    <td className="px-5 py-4">
                                                        {vendor.user ? (
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                                                                    {getInitials(
                                                                        vendor
                                                                            .user
                                                                            .name,
                                                                    )}
                                                                </div>

                                                                <div className="min-w-0">
                                                                    <p className="truncate text-sm font-medium">
                                                                        {
                                                                            vendor
                                                                                .user
                                                                                .name
                                                                        }
                                                                    </p>

                                                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                                        <Mail className="size-3" />

                                                                        <span className="truncate">
                                                                            {
                                                                                vendor
                                                                                    .user
                                                                                    .email
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <span className="text-sm text-muted-foreground">
                                                                Not assigned
                                                            </span>
                                                        )}
                                                    </td>

                                                    {/* Status */}
                                                    <td className="px-5 py-4">
                                                        {vendor.is_active ? (
                                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                                <span className="size-1.5 rounded-full bg-emerald-500" />
                                                                Active
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                                                                <span className="size-1.5 rounded-full bg-amber-500" />
                                                                Inactive
                                                            </span>
                                                        )}
                                                    </td>

                                                    {/* Created */}
                                                    <td className="px-5 py-4 text-sm text-muted-foreground">
                                                        {formatDate(
                                                            vendor.created_at,
                                                        )}
                                                    </td>

                                                    {/* Actions */}
                                                    <td className="px-5 py-4">
                                                        <div className="flex justify-end gap-2">
                                                            {canEdit && (
                                                                <Button
                                                                    asChild
                                                                    variant="outline"
                                                                    size="sm"
                                                                >
                                                                    <Link
                                                                        href={`/vendors/${vendor.id}/edit`}
                                                                    >
                                                                        <Pencil />
                                                                        Edit
                                                                    </Link>
                                                                </Button>
                                                            )}

                                                            {canDelete && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                                    onClick={() =>
                                                                        setVendorToDelete(
                                                                            vendor,
                                                                        )
                                                                    }
                                                                >
                                                                    <Trash2 />
                                                                    Delete
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pagination */}
                                {vendors.last_page > 1 && (
                                    <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                                        <p className="text-sm text-muted-foreground">
                                            Showing{' '}
                                            <span className="font-medium text-foreground">
                                                {vendors.from}
                                            </span>{' '}
                                            to{' '}
                                            <span className="font-medium text-foreground">
                                                {vendors.to}
                                            </span>{' '}
                                            of{' '}
                                            <span className="font-medium text-foreground">
                                                {vendors.total}
                                            </span>{' '}
                                            vendors
                                        </p>

                                        <div className="flex items-center gap-1">
                                            {vendors.links.map(
                                                (link, index) => {
                                                    if (index === 0) {
                                                        return (
                                                            <Button
                                                                key={`prev-${index}`}
                                                                variant="outline"
                                                                size="icon"
                                                                className="size-8"
                                                                disabled={
                                                                    !link.url
                                                                }
                                                                asChild={
                                                                    !!link.url
                                                                }
                                                            >
                                                                {link.url ? (
                                                                    <Link
                                                                        href={
                                                                            link.url
                                                                        }
                                                                    >
                                                                        <ChevronLeft />
                                                                    </Link>
                                                                ) : (
                                                                    <span>
                                                                        <ChevronLeft />
                                                                    </span>
                                                                )}
                                                            </Button>
                                                        );
                                                    }

                                                    if (
                                                        index ===
                                                        vendors.links.length - 1
                                                    ) {
                                                        return (
                                                            <Button
                                                                key={`next-${index}`}
                                                                variant="outline"
                                                                size="icon"
                                                                className="size-8"
                                                                disabled={
                                                                    !link.url
                                                                }
                                                                asChild={
                                                                    !!link.url
                                                                }
                                                            >
                                                                {link.url ? (
                                                                    <Link
                                                                        href={
                                                                            link.url
                                                                        }
                                                                    >
                                                                        <ChevronRight />
                                                                    </Link>
                                                                ) : (
                                                                    <span>
                                                                        <ChevronRight />
                                                                    </span>
                                                                )}
                                                            </Button>
                                                        );
                                                    }

                                                    return (
                                                        <Button
                                                            key={index}
                                                            variant={
                                                                link.active
                                                                    ? 'default'
                                                                    : 'outline'
                                                            }
                                                            size="sm"
                                                            className="size-8 p-0"
                                                            asChild={!!link.url}
                                                            disabled={!link.url}
                                                        >
                                                            {link.url ? (
                                                                <Link
                                                                    href={
                                                                        link.url
                                                                    }
                                                                >
                                                                    {link.label}
                                                                </Link>
                                                            ) : (
                                                                <span>
                                                                    {link.label}
                                                                </span>
                                                            )}
                                                        </Button>
                                                    );
                                                },
                                            )}
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                                <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted">
                                    {search ? (
                                        <Search className="size-6 text-muted-foreground" />
                                    ) : (
                                        <Store className="size-6 text-muted-foreground" />
                                    )}
                                </div>

                                <h3 className="font-semibold">
                                    {search
                                        ? 'No vendors found'
                                        : 'No vendors yet'}
                                </h3>

                                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                    {search
                                        ? `We couldn't find any vendors matching "${search}".`
                                        : 'Create your first vendor to get started.'}
                                </p>

                                {search ? (
                                    <Button
                                        variant="outline"
                                        className="mt-5"
                                        onClick={() => handleSearch('')}
                                    >
                                        Clear Search
                                    </Button>
                                ) : (
                                    canCreate && (
                                        <Button asChild className="mt-5">
                                            <Link href="/vendors/create">
                                                <Plus />
                                                Add Vendor
                                            </Link>
                                        </Button>
                                    )
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Move to Trash Confirmation */}
            <Dialog
                open={!!vendorToDelete}
                onOpenChange={(open) => {
                    if (!open && !deleting) {
                        setVendorToDelete(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                            <Trash2 className="size-5" />
                        </div>

                        <DialogTitle>Move vendor to trash?</DialogTitle>

                        <DialogDescription>
                            You are about to move{' '}
                            <span className="font-medium text-foreground">
                                {vendorToDelete?.name}
                            </span>{' '}
                            to the trash. The vendor will no longer appear in
                            the active vendor list and can be restored later.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-2">
                        <Button
                            variant="outline"
                            onClick={() => setVendorToDelete(null)}
                            disabled={deleting}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={deleting}
                        >
                            <Trash2 />

                            {deleting ? 'Moving to Trash...' : 'Move to Trash'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Vendor Management',
            href: '/vendors',
        },
    ],
};
