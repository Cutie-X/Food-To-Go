import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, KeyRound } from 'lucide-react';
import type { FormEvent} from 'react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Permission {
    id: number;
    name: string;
    guard_name: string;
}

interface PageProps extends Record<string, unknown> {
    permission: Permission;
}

export default function EditPermission({
    permission,
}: PageProps) {
    const [name, setName] = useState(permission.name);
    const [processing, setProcessing] = useState(false);

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        setProcessing(true);

        router.put(
            `/permissions/${permission.id}`,
            {
                name,
                guard_name: permission.guard_name,
            },
            {
                onFinish: () => setProcessing(false),
            },
        );
    };

    return (
        <>
            <Head title={`Edit ${permission.name}`} />

            <div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2">
                            <KeyRound className="size-5 text-primary" />

                            <span className="text-sm font-medium text-muted-foreground">
                                Access Control
                            </span>
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                            Edit Permission
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Update the permission definition.
                        </p>
                    </div>

                    <Button asChild variant="outline">
                        <Link href="/permissions">
                            <ArrowLeft />
                            Back to Permissions
                        </Link>
                    </Button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="max-w-2xl space-y-6"
                >
                    <div className="rounded-xl border bg-card p-5">
                        <div className="space-y-5">
                            <div>
                                <label className="text-sm font-medium">
                                    Permission Name
                                </label>

                                <Input
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    className="mt-2"
                                    required
                                />

                                <p className="mt-2 text-xs text-muted-foreground">
                                    Format:{' '}
                                    <code>
                                        module.action
                                    </code>
                                </p>
                            </div>

                            <div>
                                <label className="text-sm font-medium">
                                    Guard
                                </label>

                                <Input
                                    value={permission.guard_name}
                                    readOnly
                                    className="mt-2"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            asChild
                        >
                            <Link href="/permissions">
                                Cancel
                            </Link>
                        </Button>

                        <Button
                            type="submit"
                            disabled={processing}
                        >
                            {processing
                                ? 'Saving...'
                                : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}