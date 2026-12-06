import type { PageProps as InertiaPageProps } from '@inertiajs/core';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    KeyRound,
    MoreHorizontal,
    Plus,
    Search,
    ShieldCheck,
    Shield,
    Trash2,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';

import { index as rolesIndex } from '@/actions/App/Http/Controllers/RoleController';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Roles',
        href: rolesIndex.url(),
    },
];

interface Permission {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
    guard_name: string;
    permissions_count: number;
    permissions: Permission[];
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedRoles {
    data: Role[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}

interface PageProps extends InertiaPageProps {
    roles: PaginatedRoles;
    filters: {
        search?: string;
    };
    stats: {
        total_roles: number;
        total_permissions: number;
        protected_roles: number;
    };
    auth: {
        user: {
            permissions: string[];
        };
    };
}

export default function RolesIndex() {
    const { roles, filters, stats } = usePage<PageProps>().props;

    const [search, setSearch] = useState(filters.search ?? '');

    const handleSearch = (event: FormEvent) => {
        event.preventDefault();

        router.get(
            '/roles',
            {
                search: search || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleDelete = (role: Role) => {
        if (role.name === 'Super Admin') {
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete the "${role.name}" role?`,
        );

        if (!confirmed) {
            return;
        }

        router.delete(`/roles/${role.id}`, {
            preserveScroll: true,
        });
    };

    const formatPermission = (permission: string) => {
        return permission
            .split('.')
            .map((part) =>
                part
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, (letter) => letter.toUpperCase()),
            )
            .join(' ');
    };

    return (
        <>
            <Head title="Roles" />

            <div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                            <ShieldCheck className="size-4" />
                            <span>Role Matrix</span>
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                            Roles
                        </h1>

                        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                            Shape permission bundles with a clearer view of who
                            can do what.
                        </p>
                    </div>

                    <div className="flex w-full sm:w-auto">
                        <Button asChild className="w-full sm:w-auto">
                            <Link href="/roles/create">
                                <Plus />
                                Add Role
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="group rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    Total Roles
                                </p>

                                <p className="mt-2 text-3xl font-semibold">
                                    {stats.total_roles}
                                </p>
                            </div>

                            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105">
                                <Shield className="size-5" />
                            </div>
                        </div>
                    </div>

                    <div className="group rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    Permissions
                                </p>

                                <p className="mt-2 text-3xl font-semibold">
                                    {stats.total_permissions}
                                </p>
                            </div>

                            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105">
                                <KeyRound className="size-5" />
                            </div>
                        </div>
                    </div>

                    <div className="group rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    Protected
                                </p>

                                <p className="mt-2 text-3xl font-semibold">
                                    {stats.protected_roles}
                                </p>
                            </div>

                            <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 transition-transform duration-200 group-hover:scale-105">
                                <ShieldCheck className="size-5" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search */}
                <div className="rounded-xl border bg-card p-4 shadow-sm">
                    <form
                        onSubmit={handleSearch}
                        className="flex flex-col gap-3 sm:flex-row"
                    >
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                            <Input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search roles by name..."
                                className="pl-9"
                            />
                        </div>

                        <Button
                            type="submit"
                            variant="outline"
                            className="sm:px-5"
                        >
                            Search
                        </Button>
                    </form>
                </div>

                {/* Role Table */}
                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="border-b p-4 md:p-5">
                        <div>
                            <h2 className="text-base font-semibold">
                                All Roles
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                {roles.total} registered roles
                            </p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px]">
                            <thead>
                                <tr className="border-b bg-muted/30 text-left text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    <th className="px-5 py-4">Role</th>

                                    <th className="px-5 py-4">Permissions</th>

                                    <th className="px-5 py-4 text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {roles.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="px-6 py-16 text-center"
                                        >
                                            <div className="flex flex-col items-center justify-center">
                                                <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted">
                                                    <Shield className="size-6 text-muted-foreground" />
                                                </div>

                                                <div>
                                                    <p className="font-medium">
                                                        No roles found
                                                    </p>

                                                    <p className="mt-1 text-sm text-muted-foreground">
                                                        Try adjusting your
                                                        search.
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    roles.data.map((role) => {
                                        const visiblePermissions =
                                            role.permissions.slice(0, 3);

                                        const remaining =
                                            role.permissions_count -
                                            visiblePermissions.length;

                                        const isProtected =
                                            role.name === 'Super Admin';

                                        return (
                                            <tr
                                                key={role.id}
                                                className="group transition-colors hover:bg-muted/30"
                                            >
                                                <td className="px-5 py-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-muted/40">
                                                            {isProtected ? (
                                                                <ShieldCheck className="size-5 text-primary" />
                                                            ) : (
                                                                <Shield className="size-5 text-muted-foreground" />
                                                            )}
                                                        </div>

                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <p className="font-semibold">
                                                                    {role.name}
                                                                </p>

                                                                {isProtected && (
                                                                    <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-600">
                                                                        Protected
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                                Guard:{' '}
                                                                {
                                                                    role.guard_name
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-5">
                                                    <div className="flex max-w-3xl flex-wrap items-center gap-1.5">
                                                        {visiblePermissions.map(
                                                            (permission) => (
                                                                <span
                                                                    key={
                                                                        permission.id
                                                                    }
                                                                    className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground"
                                                                >
                                                                    {formatPermission(
                                                                        permission.name,
                                                                    )}
                                                                </span>
                                                            ),
                                                        )}

                                                        {remaining > 0 && (
                                                            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                                                                +{remaining}{' '}
                                                                more
                                                            </span>
                                                        )}

                                                        {role.permissions_count ===
                                                            0 && (
                                                            <span className="text-xs text-muted-foreground">
                                                                No permissions
                                                                assigned
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-5">
                                                    <div className="flex justify-end gap-2">
                                                        {!isProtected && (
                                                            <>
                                                                <Button
                                                                    asChild
                                                                    variant="outline"
                                                                    size="sm"
                                                                >
                                                                    <Link
                                                                        href={`/roles/${role.id}/edit`}
                                                                    >
                                                                        Edit
                                                                    </Link>
                                                                </Button>

                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        handleDelete(
                                                                            role,
                                                                        )
                                                                    }
                                                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                                >
                                                                    <Trash2 />
                                                                </Button>
                                                            </>
                                                        )}

                                                        {isProtected && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                disabled
                                                                title="Protected role"
                                                            >
                                                                <MoreHorizontal />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                {roles.last_page > 1 && (
                    <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="text-xs text-muted-foreground">
                            Showing {roles.from}–{roles.to} of {roles.total}{' '}
                            roles
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-1">
                            {roles.links.map((link, index) => {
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
                    </div>
                )}

                {roles.total > 0 && roles.last_page <= 1 && (
                    <p className="text-center text-xs text-muted-foreground">
                        Showing {roles.from}–{roles.to} of {roles.total} roles
                    </p>
                )}
            </div>
        </>
    );
}

RolesIndex.layout = {
    breadcrumbs,
};
