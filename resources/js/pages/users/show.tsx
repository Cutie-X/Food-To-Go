import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Pencil, ShieldCheck, UserRound } from 'lucide-react';

import { edit, index } from '@/actions/App/Http/Controllers/UserController';
import { Button } from '@/components/ui/button';

type User = {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    roles: string[];
    permissions: string[];
};

export default function ShowUser({ user }: { user: User }) {
    return (
        <>
            <Head title={user.name} />

            <div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <UserRound className="size-5" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">{user.name}</h1>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button asChild variant="outline"><Link href={index.url()}><ArrowLeft />Back to Users</Link></Button>
                        <Button asChild><Link href={edit.url(user)}><Pencil />Edit User</Link></Button>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <section className="rounded-xl border bg-card p-5">
                        <h2 className="font-semibold">Account status</h2>
                        <dl className="mt-4 grid gap-4 text-sm">
                            <div><dt className="text-muted-foreground">Email verification</dt><dd className="mt-1 font-medium">{user.email_verified_at ? 'Verified' : 'Not verified'}</dd></div>
                            <div><dt className="text-muted-foreground">Created</dt><dd className="mt-1 font-medium">{new Date(user.created_at).toLocaleString()}</dd></div>
                            <div><dt className="text-muted-foreground">Last updated</dt><dd className="mt-1 font-medium">{new Date(user.updated_at).toLocaleString()}</dd></div>
                        </dl>
                    </section>
                    <section className="rounded-xl border bg-card p-5">
                        <div className="flex items-center gap-2"><ShieldCheck className="size-5 text-primary" /><h2 className="font-semibold">Access</h2></div>
                        <h3 className="mt-4 text-sm text-muted-foreground">Roles</h3>
                        <div className="mt-2 flex flex-wrap gap-2">{user.roles.length ? user.roles.map((role) => <span key={role} className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{role}</span>) : <span className="text-sm text-muted-foreground">No role assigned</span>}</div>
                        <h3 className="mt-5 text-sm text-muted-foreground">Effective permissions</h3>
                        <div className="mt-2 flex flex-wrap gap-2">{user.permissions.length ? user.permissions.map((permission) => <span key={permission} className="rounded-md border px-2 py-1 text-xs">{permission}</span>) : <span className="text-sm text-muted-foreground">No permissions assigned</span>}</div>
                    </section>
                </div>
            </div>
        </>
    );
}
