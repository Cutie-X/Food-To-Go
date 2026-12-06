import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, KeyRound } from 'lucide-react';
import type { FormEvent } from 'react';

import {
    index as permissionsIndex,
    store,
} from '@/actions/App/Http/Controllers/PermissionController';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function CreatePermission() {
    const { data, setData, post, processing, errors } = useForm({ name: '', guard_name: 'web' });

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        post(store.url());
    }

    return (
        <>
            <Head title="Create Permission" />
            <div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
                <div className="flex items-center justify-between gap-4">
                    <div><div className="mb-2 flex items-center gap-2 text-muted-foreground"><KeyRound className="size-5 text-primary" />Access Control</div><h1 className="text-2xl font-semibold tracking-tight">Create Permission</h1><p className="mt-1 text-sm text-muted-foreground">Add a permission that can be assigned to roles.</p></div>
                    <Button asChild variant="outline"><Link href={permissionsIndex.url()}><ArrowLeft />Back to Permissions</Link></Button>
                </div>
                <form onSubmit={submit} className="max-w-2xl space-y-6">
                    <div className="space-y-5 rounded-xl border bg-card p-5">
                        <label className="grid gap-2 text-sm font-medium">Permission name<Input value={data.name} onChange={(event) => setData('name', event.target.value)} placeholder="users.export" required />{errors.name && <span className="text-xs text-destructive">{errors.name}</span>}<span className="text-xs font-normal text-muted-foreground">Use lowercase <code>module.action</code> format.</span></label>
                        <label className="grid gap-2 text-sm font-medium">Guard<Input value={data.guard_name} readOnly />{errors.guard_name && <span className="text-xs text-destructive">{errors.guard_name}</span>}</label>
                    </div>
                    <div className="flex justify-end gap-2"><Button asChild type="button" variant="outline"><Link href={permissionsIndex.url()}>Cancel</Link></Button><Button type="submit" disabled={processing}>{processing ? 'Creating...' : 'Create Permission'}</Button></div>
                </form>
            </div>
        </>
    );
}
