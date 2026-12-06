import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Clock3,
    Database,
    RefreshCw,
} from 'lucide-react';

import { index as databaseMaintenanceIndex } from '@/actions/App/Http/Controllers/DatabaseMaintenanceController';
import { Button } from '@/components/ui/button';
import type { BreadcrumbItem } from '@/types';

type DatabaseMaintenanceProps = {
    connectionStatus: 'connected' | 'unavailable';
    driver: string;
    migrationStatus: 'up_to_date' | 'pending' | 'unavailable';
    appliedMigrations: number | null;
    pendingMigrations: number | null;
    checkedAt: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Database Status',
        href: databaseMaintenanceIndex.url(),
    },
];

export default function DatabaseMaintenance({
    connectionStatus,
    driver,
    migrationStatus,
    appliedMigrations,
    pendingMigrations,
    checkedAt,
}: DatabaseMaintenanceProps) {
    const connectionIsAvailable = connectionStatus === 'connected';
    const migrationsAreAvailable = migrationStatus !== 'unavailable';

    return (
        <>
            <Head title="Database Status" />

            <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 md:p-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-primary">
                            <Database className="size-4" />
                            Super Admin
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Database Status
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Read-only connection and migration health overview.
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href={databaseMaintenanceIndex()}>
                            <RefreshCw className="mr-2 size-4" />
                            Refresh status
                        </Link>
                    </Button>
                </header>

                <section className="grid gap-4 sm:grid-cols-2">
                    <article className="rounded-xl border bg-card p-5">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h2 className="font-medium">
                                    Database connection
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {connectionIsAvailable
                                        ? 'The application can connect to its configured database.'
                                        : 'The configured database is currently unavailable.'}
                                </p>
                            </div>
                            {connectionIsAvailable ? (
                                <CheckCircle2 className="size-5 text-green-600" />
                            ) : (
                                <AlertCircle className="size-5 text-destructive" />
                            )}
                        </div>
                        <p className="mt-5 text-lg font-semibold">
                            {connectionIsAvailable
                                ? 'Connected'
                                : 'Unavailable'}
                        </p>
                    </article>

                    <article className="rounded-xl border bg-card p-5">
                        <h2 className="font-medium">Database driver</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Safe driver label; connection details are not shown.
                        </p>
                        <p className="mt-5 text-lg font-semibold">{driver}</p>
                    </article>

                    <article className="rounded-xl border bg-card p-5 sm:col-span-2">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h2 className="font-medium">
                                        Migration status
                                    </h2>
                                    {migrationsAreAvailable ? (
                                        migrationStatus === 'up_to_date' ? (
                                            <CheckCircle2 className="size-4 text-green-600" />
                                        ) : (
                                            <AlertCircle className="size-4 text-amber-600" />
                                        )
                                    ) : (
                                        <AlertCircle className="size-4 text-destructive" />
                                    )}
                                </div>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {migrationStatus === 'up_to_date'
                                        ? 'All discovered migration files are recorded as applied.'
                                        : migrationStatus === 'pending'
                                          ? 'Some discovered migration files have not been applied.'
                                          : 'Migration status could not be checked.'}
                                </p>
                            </div>
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div className="rounded-lg bg-muted/50 px-4 py-3">
                                    <p className="text-muted-foreground">
                                        Applied
                                    </p>
                                    <p className="mt-1 font-semibold">
                                        {appliedMigrations ?? 'Unavailable'}
                                    </p>
                                </div>
                                <div className="rounded-lg bg-muted/50 px-4 py-3">
                                    <p className="text-muted-foreground">
                                        Pending
                                    </p>
                                    <p className="mt-1 font-semibold">
                                        {pendingMigrations ?? 'Unavailable'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </article>
                </section>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock3 className="size-4" />
                    Last checked: {checkedAt}
                </div>

                <p className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm text-muted-foreground">
                    This page only checks connectivity and migration records. It
                    does not run migrations, change schema, or modify database
                    records.
                </p>
            </main>
        </>
    );
}

DatabaseMaintenance.layout = {
    breadcrumbs,
};
