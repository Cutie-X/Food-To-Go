import { Head, router, usePage } from '@inertiajs/react';
import { KeyRound, Plus, Search, Shield, Trash2, X } from 'lucide-react';
import { useState } from 'react';

import { index as permissionsIndex } from '@/actions/App/Http/Controllers/PermissionController';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Permissions',
        href: permissionsIndex.url(),
    },
];

interface Role {
    id: number;
    name: string;
}

interface Permission {
    id: number;
    name: string;
    guard_name: string;
    module: string;
    category: string;
    roles_count: number;
    roles: Role[];
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedPermissions {
    data: Permission[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}

interface FiltersData {
    categories: string[];
    modules: string[];
    guards: string[];
}

interface PageProps extends Record<string, unknown> {
    permissions: PaginatedPermissions;

    filters: {
        search?: string;
        category?: string;
        guard?: string;
        module?: string;
    };

    filtersData: FiltersData;

    stats: {
        total_permissions: number;
        active_guards: number;
        categories: number;
    };
}

export default function PermissionsIndex() {
    const page = usePage<PageProps>();

    const { permissions, filters, filtersData, stats } = page.props;

    const [search, setSearch] = useState(filters.search ?? '');
    const [category, setCategory] = useState(filters.category ?? '');
    const [guard, setGuard] = useState(filters.guard ?? '');
    const [module, setModule] = useState(filters.module ?? '');

    /*
    |--------------------------------------------------------------------------
    | Apply Filters
    |--------------------------------------------------------------------------
    */

    const applyFilters = (
        nextSearch = search,
        nextCategory = category,
        nextGuard = guard,
        nextModule = module,
    ) => {
        router.get(
            '/permissions',
            {
                search: nextSearch || undefined,
                category: nextCategory || undefined,
                guard: nextGuard || undefined,
                module: nextModule || undefined,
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
    | Search
    |--------------------------------------------------------------------------
    */

    const handleSearch = () => {
        applyFilters();
    };

    /*
    |--------------------------------------------------------------------------
    | Clear
    |--------------------------------------------------------------------------
    */

    const clearFilters = () => {
        setSearch('');
        setCategory('');
        setGuard('');
        setModule('');

        router.get(
            '/permissions',
            {},
            {
                preserveState: false,
                preserveScroll: false,
                replace: true,
            },
        );
    };

    /*
    |--------------------------------------------------------------------------
    | Filter Changes
    |--------------------------------------------------------------------------
    */

    const handleCategoryChange = (value: string) => {
        setCategory(value);

        applyFilters(search, value, guard, module);
    };

    const handleGuardChange = (value: string) => {
        setGuard(value);

        applyFilters(search, category, value, module);
    };

    const handleModuleChange = (value: string) => {
        setModule(value);

        applyFilters(search, category, guard, value);
    };

    /*
    |--------------------------------------------------------------------------
    | Navigation
    |--------------------------------------------------------------------------
    */

    const goToCreate = () => {
        router.get('/permissions/create');
    };

    const goToEdit = (permission: Permission) => {
        router.get(`/permissions/${permission.id}/edit`);
    };

    /*
    |--------------------------------------------------------------------------
    | Delete
    |--------------------------------------------------------------------------
    */

    const handleDelete = (permission: Permission) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${permission.name}"?\n\nThis permission will be removed from the system.`,
        );

        if (!confirmed) {
            return;
        }

        router.delete(`/permissions/${permission.id}`, {
            preserveScroll: true,
        });
    };

    /*
    |--------------------------------------------------------------------------
    | Formatting
    |--------------------------------------------------------------------------
    */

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

    /*
    |--------------------------------------------------------------------------
    | Active Filters
    |--------------------------------------------------------------------------
    */

    const activeFilterCount =
        Number(search !== '') +
        Number(category !== '') +
        Number(guard !== '') +
        Number(module !== '');

    /*
    |--------------------------------------------------------------------------
    | Render
    |--------------------------------------------------------------------------
    */

    return (
        <>
            <Head title="Permissions" />

            <div className="flex w-full min-w-0 flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
                {/* =========================================================
                    HEADER
                ========================================================= */}

                <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                                <KeyRound className="size-4 text-primary" />
                            </div>

                            <span className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                                Access Control
                            </span>
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                            Permissions
                        </h1>

                        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                            Keep every system capability explicit, searchable,
                            and easier to audit.
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={goToCreate}
                        className="w-full sm:w-auto"
                    >
                        <Plus />
                        Add Permission
                    </Button>
                </div>

                {/* =========================================================
                    STATS
                ========================================================= */}

                <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-xl border bg-card p-5">
                        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                            Total Permissions
                        </p>

                        <div className="mt-2 flex items-center justify-between">
                            <p className="text-3xl font-semibold">
                                {stats.total_permissions}
                            </p>

                            <KeyRound className="size-5 text-primary" />
                        </div>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                            Active Guards
                        </p>

                        <div className="mt-2 flex items-center justify-between">
                            <p className="text-3xl font-semibold">
                                {stats.active_guards}
                            </p>

                            <Shield className="size-5 text-primary" />
                        </div>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                            Categories
                        </p>

                        <div className="mt-2 flex items-center justify-between">
                            <p className="text-3xl font-semibold">
                                {stats.categories}
                            </p>

                            <KeyRound className="size-5 text-primary" />
                        </div>
                    </div>
                </div>

                {/* =========================================================
                    FILTER BAR
                ========================================================= */}

                <div className="rounded-xl border bg-card p-4">
                    <div className="flex flex-col gap-3">
                        {/* Search Row */}

                        <div className="flex flex-col gap-3 lg:flex-row">
                            <div className="relative min-w-0 flex-1">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                <Input
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                            event.preventDefault();
                                            handleSearch();
                                        }
                                    }}
                                    placeholder="Search permissions..."
                                    className="pl-9"
                                />
                            </div>

                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleSearch}
                                className="w-full lg:w-auto"
                            >
                                <Search />
                                Search
                            </Button>

                            {activeFilterCount > 0 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={clearFilters}
                                    className="w-full lg:w-auto"
                                >
                                    <X />
                                    Clear
                                </Button>
                            )}
                        </div>

                        {/* Dropdown Filters */}

                        <div className="grid gap-3 sm:grid-cols-3">
                            {/* Category */}

                            <select
                                value={category}
                                onChange={(event) =>
                                    handleCategoryChange(event.target.value)
                                }
                                className="h-10 w-full rounded-md border bg-background px-3 text-sm transition-colors outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                            >
                                <option value="">All Categories</option>

                                {filtersData.categories.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>

                            {/* Guard */}

                            <select
                                value={guard}
                                onChange={(event) =>
                                    handleGuardChange(event.target.value)
                                }
                                className="h-10 w-full rounded-md border bg-background px-3 text-sm transition-colors outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                            >
                                <option value="">All Guards</option>

                                {filtersData.guards.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>

                            {/* Module */}

                            <select
                                value={module}
                                onChange={(event) =>
                                    handleModuleChange(event.target.value)
                                }
                                className="h-10 w-full rounded-md border bg-background px-3 text-sm transition-colors outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                            >
                                <option value="">All Modules</option>

                                {filtersData.modules.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Filter Status */}

                        <div className="flex items-center justify-between border-t pt-3">
                            <p className="text-xs text-muted-foreground">
                                {activeFilterCount === 0
                                    ? 'Showing all permissions'
                                    : `${activeFilterCount} filter${
                                          activeFilterCount > 1 ? 's' : ''
                                      } active`}
                            </p>

                            <p className="text-xs text-muted-foreground">
                                {permissions.total} result
                                {permissions.total !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>
                </div>

                {/* =========================================================
                    TABLE
                ========================================================= */}

                <div className="w-full min-w-0 rounded-xl border bg-card">
                    <div className="w-full overflow-x-auto">
                        <table className="w-full min-w-[950px] border-collapse text-sm">
                            <thead className="border-b bg-muted/30">
                                <tr>
                                    <th className="px-5 py-4 text-left font-medium">
                                        Permission
                                    </th>

                                    <th className="px-5 py-4 text-left font-medium">
                                        Module
                                    </th>

                                    <th className="px-5 py-4 text-left font-medium">
                                        Category
                                    </th>

                                    <th className="px-5 py-4 text-left font-medium">
                                        Guard
                                    </th>

                                    <th className="px-5 py-4 text-left font-medium">
                                        Roles
                                    </th>

                                    <th className="px-5 py-4 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {permissions.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                                                    <KeyRound className="size-6 text-muted-foreground" />
                                                </div>

                                                <p className="font-medium">
                                                    No permissions found
                                                </p>

                                                <p className="text-sm text-muted-foreground">
                                                    Try adjusting your filters.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    permissions.data.map((permission) => (
                                        <tr
                                            key={permission.id}
                                            className="transition-colors hover:bg-muted/20"
                                        >
                                            {/* Permission */}

                                            <td className="px-5 py-4 align-middle">
                                                <div>
                                                    <p className="font-medium">
                                                        {formatPermission(
                                                            permission.name,
                                                        )}
                                                    </p>

                                                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                                                        {permission.name}
                                                    </p>
                                                </div>
                                            </td>

                                            {/* Module */}

                                            <td className="px-5 py-4 align-middle">
                                                <span className="inline-flex rounded-full border bg-muted/40 px-2.5 py-1 text-xs whitespace-nowrap">
                                                    {permission.module}
                                                </span>
                                            </td>

                                            {/* Category */}

                                            <td className="px-5 py-4 align-middle">
                                                <span className="inline-flex rounded-full border bg-primary/5 px-2.5 py-1 text-xs whitespace-nowrap text-primary">
                                                    {permission.category}
                                                </span>
                                            </td>

                                            {/* Guard */}

                                            <td className="px-5 py-4 align-middle">
                                                <span className="inline-flex rounded-full border bg-muted/40 px-2.5 py-1 font-mono text-xs">
                                                    {permission.guard_name}
                                                </span>
                                            </td>

                                            {/* Roles */}

                                            <td className="px-5 py-4 align-middle">
                                                <div className="flex max-w-xs flex-wrap gap-1.5">
                                                    {permission.roles
                                                        .slice(0, 2)
                                                        .map((role) => (
                                                            <span
                                                                key={role.id}
                                                                className="rounded-full bg-muted px-2 py-1 text-xs"
                                                            >
                                                                {role.name}
                                                            </span>
                                                        ))}

                                                    {permission.roles_count >
                                                        2 && (
                                                        <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                                                            +
                                                            {permission.roles_count -
                                                                2}{' '}
                                                            more
                                                        </span>
                                                    )}

                                                    {permission.roles_count ===
                                                        0 && (
                                                        <span className="text-xs text-muted-foreground">
                                                            Unassigned
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Actions */}

                                            <td className="px-5 py-4 align-middle">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            goToEdit(permission)
                                                        }
                                                    >
                                                        Edit
                                                    </Button>

                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        aria-label={`Delete ${permission.name}`}
                                                        className="text-destructive hover:text-destructive"
                                                        onClick={() =>
                                                            handleDelete(
                                                                permission,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* =========================================================
                    PAGINATION
                ========================================================= */}

                {permissions.last_page > 1 && (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                        {permissions.links.map((link, index) => {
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
                                    type="button"
                                    variant={
                                        link.active ? 'default' : 'outline'
                                    }
                                    size="sm"
                                    onClick={() =>
                                        router.get(
                                            link.url!,
                                            {},
                                            {
                                                preserveState: true,
                                                preserveScroll: false,
                                            },
                                        )
                                    }
                                >
                                    <span
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                </Button>
                            );
                        })}
                    </div>
                )}

                {/* =========================================================
                    RESULTS
                ========================================================= */}

                {permissions.total > 0 && (
                    <p className="pb-2 text-center text-xs text-muted-foreground">
                        Showing {permissions.from}–{permissions.to} of{' '}
                        {permissions.total} permissions
                    </p>
                )}
            </div>
        </>
    );
}

PermissionsIndex.layout = {
    breadcrumbs,
};
