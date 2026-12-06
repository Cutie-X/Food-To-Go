import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Eye,
    Mail,
    Pencil,
    Plus,
    Search,
    Trash2,
    UserRound,
    Users,
    UserX,
} from 'lucide-react';
import { useState } from 'react';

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

interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    roles: string[];
    created_at: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedUsers {
    data: User[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}

interface Props {
    users: PaginatedUsers;

    filters: {
        search?: string;
    };

    stats: {
        total: number;
        verified: number;
        unverified: number;
    };
}

interface AuthUser {
    id: number;
    name: string;
    email: string;
    roles: string[];
    permissions: string[];
}

interface PageProps extends Record<string, unknown> {
    auth: {
        user: AuthUser | null;
    };
}

export default function Index({ users, filters, stats }: Props) {
    const { auth } = usePage<PageProps>().props;

    const [search, setSearch] = useState(filters.search ?? '');
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const [deleting, setDeleting] = useState(false);

    /*
    |--------------------------------------------------------------------------
    | Permission Helpers
    |--------------------------------------------------------------------------
    */

    const hasPermission = (permission: string): boolean => {
        return auth.user?.permissions.includes(permission) ?? false;
    };

    const canViewDetails = hasPermission('users.view_details');
    const canCreate = hasPermission('users.create');
    const canEdit = hasPermission('users.edit');
    const canDelete = hasPermission('users.delete');
    const canViewDeleted = hasPermission('users.view_deleted');

    /*
    |--------------------------------------------------------------------------
    | Search
    |--------------------------------------------------------------------------
    */

    const handleSearch = (value: string) => {
        setSearch(value);

        router.get(
            '/users',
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

    /*
    |--------------------------------------------------------------------------
    | Delete
    |--------------------------------------------------------------------------
    */

    const handleDelete = () => {
        if (!userToDelete || !canDelete) {
            return;
        }

        setDeleting(true);

        router.delete(`/users/${userToDelete.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setUserToDelete(null);
            },
        });
    };

    /*
    |--------------------------------------------------------------------------
    | Helpers
    |--------------------------------------------------------------------------
    */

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

    const getRoleLabel = (roles: string[]) => {
        if (!roles || roles.length === 0) {
            return 'No Role';
        }

        return roles.join(', ');
    };

    return (
        <>
            <Head title="User Management" />

            <div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="size-4" />
                            <span>Administration</span>
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                            User Management
                        </h1>

                        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                            Manage user accounts, view account details, and
                            maintain your system users.
                        </p>
                    </div>

                    {/* User Actions */}
                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                        {canViewDeleted && (
                            <Button
                                asChild
                                variant="outline"
                                size="lg"
                                className="w-full sm:w-auto"
                            >
                                <Link href="/users/deleted">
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
                                <Link href="/users/create">
                                    <Plus />
                                    Add New User
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Statistics */}
                <div className="grid gap-4 sm:grid-cols-3">
                    {/* Total Users */}
                    <div className="group rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Total Users
                                </p>

                                <p className="mt-2 text-3xl font-semibold tracking-tight">
                                    {stats.total}
                                </p>
                            </div>

                            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105">
                                <Users className="size-5" />
                            </div>
                        </div>
                    </div>

                    {/* Verified */}
                    <div className="group rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Verified Accounts
                                </p>

                                <p className="mt-2 text-3xl font-semibold tracking-tight">
                                    {stats.verified}
                                </p>
                            </div>

                            <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="size-5" />
                            </div>
                        </div>
                    </div>

                    {/* Unverified */}
                    <div className="group rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Unverified Accounts
                                </p>

                                <p className="mt-2 text-3xl font-semibold tracking-tight">
                                    {stats.unverified}
                                </p>
                            </div>

                            <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                <UserX className="size-5" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Users Table */}
                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    {/* Table Header */}
                    <div className="flex flex-col gap-4 border-b p-4 md:flex-row md:items-center md:justify-between md:p-5">
                        <div>
                            <h2 className="font-semibold">All Users</h2>

                            <p className="text-sm text-muted-foreground">
                                {users.total} registered account
                                {users.total !== 1 ? 's' : ''}
                            </p>
                        </div>

                        <div className="relative w-full md:max-w-sm">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                            <Input
                                value={search}
                                onChange={(event) =>
                                    handleSearch(event.target.value)
                                }
                                placeholder="Search by name, email, or role..."
                                className="pl-9"
                            />
                        </div>
                    </div>

                    {users.data.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[800px]">
                                    <thead>
                                        <tr className="border-b bg-muted/30 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                            <th className="px-5 py-3.5">
                                                User
                                            </th>

                                            <th className="px-5 py-3.5">
                                                Email
                                            </th>

                                            <th className="px-5 py-3.5">
                                                Verification
                                            </th>

                                            <th className="px-5 py-3.5">
                                                Role
                                            </th>

                                            <th className="px-5 py-3.5">
                                                Joined
                                            </th>

                                            <th className="px-5 py-3.5 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y">
                                        {users.data.map((user) => (
                                            <tr
                                                key={user.id}
                                                className="group transition-colors hover:bg-muted/30"
                                            >
                                                {/* User */}
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                                            {getInitials(
                                                                user.name,
                                                            )}
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="truncate font-medium">
                                                                {user.name}
                                                            </p>

                                                            <p className="text-xs text-muted-foreground">
                                                                ID #{user.id}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Email */}
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                        <Mail className="size-4 shrink-0" />

                                                        <span>
                                                            {user.email}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Verification */}
                                                <td className="px-5 py-4">
                                                    {user.email_verified_at ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                            <span className="size-1.5 rounded-full bg-emerald-500" />
                                                            Verified
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                                                            <span className="size-1.5 rounded-full bg-amber-500" />
                                                            Unverified
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Role */}
                                                <td className="px-5 py-4">
                                                    <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                                                        {getRoleLabel(
                                                            user.roles,
                                                        )}
                                                    </span>
                                                </td>

                                                {/* Joined */}
                                                <td className="px-5 py-4 text-sm text-muted-foreground">
                                                    {formatDate(
                                                        user.created_at,
                                                    )}
                                                </td>

                                                {/* Actions */}
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        {/* View */}
                                                        {canViewDetails && (
                                                            <Button
                                                                asChild
                                                                variant="outline"
                                                                size="sm"
                                                            >
                                                                <Link
                                                                    href={`/users/${user.id}`}
                                                                >
                                                                    <Eye />
                                                                    View
                                                                </Link>
                                                            </Button>
                                                        )}

                                                        {/* Edit */}
                                                        {canEdit && (
                                                            <Button
                                                                asChild
                                                                variant="outline"
                                                                size="sm"
                                                            >
                                                                <Link
                                                                    href={`/users/${user.id}/edit`}
                                                                >
                                                                    <Pencil />
                                                                    Edit
                                                                </Link>
                                                            </Button>
                                                        )}

                                                        {/* Delete */}
                                                        {canDelete && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                                onClick={() =>
                                                                    setUserToDelete(
                                                                        user,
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
                            {users.last_page > 1 && (
                                <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="text-sm text-muted-foreground">
                                        Showing{' '}
                                        <span className="font-medium text-foreground">
                                            {users.from}
                                        </span>{' '}
                                        to{' '}
                                        <span className="font-medium text-foreground">
                                            {users.to}
                                        </span>{' '}
                                        of{' '}
                                        <span className="font-medium text-foreground">
                                            {users.total}
                                        </span>{' '}
                                        users
                                    </p>

                                    <div className="flex items-center gap-1">
                                        {users.links.map((link, index) => {
                                            if (index === 0) {
                                                return (
                                                    <Button
                                                        key={`prev-${index}`}
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-8"
                                                        disabled={!link.url}
                                                        asChild={!!link.url}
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
                                                users.links.length - 1
                                            ) {
                                                return (
                                                    <Button
                                                        key={`next-${index}`}
                                                        variant="outline"
                                                        size="icon"
                                                        className="size-8"
                                                        disabled={!link.url}
                                                        asChild={!!link.url}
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
                                                        <Link href={link.url}>
                                                            {link.label}
                                                        </Link>
                                                    ) : (
                                                        <span>
                                                            {link.label}
                                                        </span>
                                                    )}
                                                </Button>
                                            );
                                        })}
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
                                    <UserRound className="size-6 text-muted-foreground" />
                                )}
                            </div>

                            <h3 className="font-semibold">
                                {search ? 'No users found' : 'No users yet'}
                            </h3>

                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                {search
                                    ? `We couldn't find any users matching "${search}".`
                                    : 'Create your first user account to get started.'}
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
                                    <Button
                                        asChild
                                        className="mt-5"
                                    >
                                        <Link href="/users/create">
                                            <Plus />
                                            Add New User
                                        </Link>
                                    </Button>
                                )
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Delete Confirmation */}
            <Dialog
                open={!!userToDelete}
                onOpenChange={(open) => {
                    if (!open && !deleting) {
                        setUserToDelete(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                            <Trash2 className="size-5" />
                        </div>

                        <DialogTitle>
                            Delete user account?
                        </DialogTitle>

                        <DialogDescription>
                            You are about to move{' '}
                            <span className="font-medium text-foreground">
                                {userToDelete?.name}
                            </span>{' '}
                            to the trash. You can restore this account later.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-2">
                        <Button
                            variant="outline"
                            onClick={() => setUserToDelete(null)}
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
            title: 'User Management',
            href: '/users',
        },
    ],
};