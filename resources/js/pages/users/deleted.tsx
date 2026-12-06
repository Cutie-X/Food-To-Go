import { Head, Link, router, usePage } from '@inertiajs/react';
import { RotateCcw, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';

type User = {
    id: number;
    name: string;
    email: string;
    deleted_at: string;
    roles: string[];
};

type PaginatedUsers = {
    data: User[];
    current_page: number;
    last_page: number;
    total: number;
};

type PageProps = {
    users: PaginatedUsers;
    filters: {
        search?: string;
    };
    auth: {
        user: {
            permissions: string[];
        };
    };
};

export default function DeletedUsers() {
    const { users, filters, auth } = usePage<PageProps>().props;

    const [search, setSearch] = useState(filters.search ?? '');

    const canRestore = auth.user.permissions.includes('users.restore');
    const canForceDelete = auth.user.permissions.includes('users.force_delete');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();

        router.get(
            '/users/deleted',
            { search: search || undefined },
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    const handleRestore = (id: number) => {
        if (!confirm('Are you sure you want to restore this user?')) {
            return;
        }

        router.patch(`/users/${id}/restore`);
    };

    const handleForceDelete = (id: number) => {
        if (
            !confirm(
                'This will permanently delete the user. This action cannot be undone. Continue?',
            )
        ) {
            return;
        }

        router.delete(`/users/${id}/force-delete`);
    };

    return (
        <>
            <Head title="Deleted Users" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Deleted Users
                    </h1>

                    <p className="text-muted-foreground">
                        Manage users that have been moved to the trash.
                    </p>
                </div>

                <div className="rounded-xl border bg-card p-5">
                    <form
                        onSubmit={handleSearch}
                        className="flex flex-col gap-3 sm:flex-row"
                    >
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search deleted users..."
                                className="w-full rounded-lg border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                            />
                        </div>

                        <button
                            type="submit"
                            className="rounded-lg border bg-background px-4 py-2 text-sm font-medium hover:bg-accent"
                        >
                            Search
                        </button>
                    </form>
                </div>

                <div className="overflow-hidden rounded-xl border bg-card">
                    {users.data.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="border-b bg-muted/40">
                                    <tr>
                                        <th className="px-5 py-3 text-left font-medium">
                                            User
                                        </th>

                                        <th className="px-5 py-3 text-left font-medium">
                                            Role
                                        </th>

                                        <th className="px-5 py-3 text-left font-medium">
                                            Deleted At
                                        </th>

                                        <th className="px-5 py-3 text-right font-medium">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {users.data.map((user) => (
                                        <tr
                                            key={user.id}
                                            className="border-b last:border-0"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="font-medium">
                                                    {user.name}
                                                </div>

                                                <div className="text-xs text-muted-foreground">
                                                    {user.email}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                {user.roles.length > 0
                                                    ? user.roles.join(', ')
                                                    : 'No role'}
                                            </td>

                                            <td className="px-5 py-4 text-muted-foreground">
                                                {new Date(
                                                    user.deleted_at,
                                                ).toLocaleString()}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    {canRestore && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleRestore(
                                                                    user.id,
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-accent"
                                                        >
                                                            <RotateCcw className="size-4" />
                                                            Restore
                                                        </button>
                                                    )}

                                                    {canForceDelete && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleForceDelete(
                                                                    user.id,
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-destructive hover:text-destructive-foreground"
                                                        >
                                                            <Trash2 className="size-4" />
                                                            Delete Permanently
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-10 text-center">
                            <Trash2 className="mx-auto mb-3 size-8 text-muted-foreground" />

                            <h2 className="font-semibold">
                                Trash is empty
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                There are no deleted users to display.
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>
                        Showing {users.data.length} of {users.total} deleted
                        users
                    </span>

                    <Link
                        href="/users"
                        className="font-medium text-foreground hover:underline"
                    >
                        Back to Users
                    </Link>
                </div>
            </div>
        </>
    );
}