import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Check, ShieldCheck } from 'lucide-react';
import type { FormEvent} from 'react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Permission {
    id: number;
    name: string;
}

interface PermissionGroup {
    category: string;
    permissions: Permission[];
}

interface Role {
    id: number;
    name: string;
    guard_name: string;
    permissions: number[];
}

interface PageProps extends Record<string, unknown> {
    role: Role;
    permissions: PermissionGroup[];
    protected: boolean;
}

export default function EditRole({
    role,
    permissions,
    protected: isProtected,
}: PageProps) {
    const [name, setName] = useState(role.name);
    const [selectedPermissions, setSelectedPermissions] = useState<number[]>(
        role.permissions,
    );
    const [processing, setProcessing] = useState(false);

    const togglePermission = (id: number) => {
        if (isProtected) {
            return;
        }

        setSelectedPermissions((current) =>
            current.includes(id)
                ? current.filter((permissionId) => permissionId !== id)
                : [...current, id],
        );
    };

    const toggleCategory = (group: PermissionGroup) => {
        if (isProtected) {
            return;
        }

        const ids = group.permissions.map((permission) => permission.id);

        const allSelected = ids.every((id) =>
            selectedPermissions.includes(id),
        );

        setSelectedPermissions((current) =>
            allSelected
                ? current.filter((id) => !ids.includes(id))
                : Array.from(new Set([...current, ...ids])),
        );
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        if (isProtected) {
            return;
        }

        setProcessing(true);

        router.put(
            `/roles/${role.id}`,
            {
                name,
                permissions: selectedPermissions,
            },
            {
                onFinish: () => setProcessing(false),
            },
        );
    };

    return (
        <>
            <Head title={`Edit ${role.name}`} />

            <div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2">
                            <ShieldCheck className="size-5 text-primary" />

                            <span className="text-sm font-medium text-muted-foreground">
                                Role Management
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                                Edit Role
                            </h1>

                            {isProtected && (
                                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600">
                                    Protected
                                </span>
                            )}
                        </div>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage the role name and assigned permissions.
                        </p>
                    </div>

                    <Button asChild variant="outline">
                        <Link href="/roles">
                            <ArrowLeft />
                            Back to Roles
                        </Link>
                    </Button>
                </div>

                {isProtected && (
                    <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-700">
                        The Super Admin role is protected and cannot be
                        modified.
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Role Name */}
                    <div className="rounded-xl border bg-card p-5">
                        <label className="text-sm font-medium">
                            Role Name
                        </label>

                        <Input
                            value={name}
                            onChange={(event) =>
                                setName(event.target.value)
                            }
                            disabled={isProtected}
                            className="mt-2 max-w-xl"
                            required
                        />
                    </div>

                    {/* Permissions */}
                    <div className="overflow-hidden rounded-xl border bg-card">
                        <div className="border-b p-5">
                            <h2 className="font-semibold">Permissions</h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Select the actions this role is allowed to
                                perform.
                            </p>
                        </div>

                        <div className="divide-y">
                            {permissions.map((group) => {
                                const ids = group.permissions.map(
                                    (permission) => permission.id,
                                );

                                const selectedCount = ids.filter((id) =>
                                    selectedPermissions.includes(id),
                                ).length;

                                const allSelected =
                                    ids.length > 0 &&
                                    selectedCount === ids.length;

                                return (
                                    <div key={group.category} className="p-5">
                                        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <h3 className="font-medium">
                                                    {group.category}
                                                </h3>

                                                <p className="text-xs text-muted-foreground">
                                                    {selectedCount} of{' '}
                                                    {ids.length} selected
                                                </p>
                                            </div>

                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={isProtected}
                                                onClick={() =>
                                                    toggleCategory(group)
                                                }
                                            >
                                                {allSelected
                                                    ? 'Clear All'
                                                    : 'Select All'}
                                            </Button>
                                        </div>

                                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                            {group.permissions.map(
                                                (permission) => {
                                                    const selected =
                                                        selectedPermissions.includes(
                                                            permission.id,
                                                        );

                                                    return (
                                                        <button
                                                            key={permission.id}
                                                            type="button"
                                                            disabled={
                                                                isProtected
                                                            }
                                                            onClick={() =>
                                                                togglePermission(
                                                                    permission.id,
                                                                )
                                                            }
                                                            className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                                                                selected
                                                                    ? 'border-primary/40 bg-primary/5'
                                                                    : 'hover:bg-muted/40'
                                                            } ${
                                                                isProtected
                                                                    ? 'cursor-not-allowed opacity-70'
                                                                    : ''
                                                            }`}
                                                        >
                                                            <span
                                                                className={`flex size-5 shrink-0 items-center justify-center rounded border ${
                                                                    selected
                                                                        ? 'border-primary bg-primary text-primary-foreground'
                                                                        : 'bg-background'
                                                                }`}
                                                            >
                                                                {selected && (
                                                                    <Check className="size-3.5" />
                                                                )}
                                                            </span>

                                                            <span className="min-w-0 break-words text-sm">
                                                                {permission.name}
                                                            </span>
                                                        </button>
                                                    );
                                                },
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            asChild
                        >
                            <Link href="/roles">Cancel</Link>
                        </Button>

                        <Button
                            type="submit"
                            disabled={processing || isProtected}
                        >
                            {processing ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}