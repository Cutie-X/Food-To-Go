import { Link } from '@inertiajs/react';
import {
    Activity,
    Download,
    MessageSquareText,
    Package,
    Star,
    Store,
    Users,
} from 'lucide-react';

import { exportMethod as exportReport } from '@/actions/App/Http/Controllers/ReportsController';
import { Button } from '@/components/ui/button';
import SiteLayout from '@/layouts/site-layout';

type Summary = {
    registered_users: number;
    active_vendors: number;
    inactive_vendors: number;
    menu_items: number;
    available_menu_items: number;
    reviews: number;
    average_rating: number;
};

type TopVendor = {
    id: number;
    name: string;
    average_rating: number;
    reviews_count: number;
};

type MenuListing = {
    id: number;
    name: string;
    vendor_name: string;
    category: string | null;
    price: string;
    is_available: boolean;
};

type UserActivity = {
    id: number;
    user_name: string | null;
    route_name: string;
    method: string;
    subject_type: string | null;
    subject_id: string | null;
    status_code: number;
    created_at: string;
};

const summaryCards: {
    key: keyof Summary;
    label: string;
    icon: typeof Users;
    format?: (value: number) => string;
}[] = [
    { key: 'registered_users', label: 'Registered users', icon: Users },
    { key: 'active_vendors', label: 'Active vendors', icon: Store },
    { key: 'menu_items', label: 'Menu items', icon: Package },
    { key: 'reviews', label: 'Customer reviews', icon: MessageSquareText },
    {
        key: 'average_rating',
        label: 'Average rating',
        icon: Star,
        format: (value) => (value ? `${value.toFixed(2)} / 5` : 'No ratings'),
    },
];

export default function ReportsIndex({
    scope,
    summary,
    topVendors,
    menuListings,
    activities,
    canViewActivities,
}: {
    scope: 'system' | 'vendor';
    summary: Partial<Summary>;
    topVendors: TopVendor[];
    menuListings: MenuListing[];
    activities: UserActivity[];
    canViewActivities: boolean;
}) {
    const isVendorReport = scope === 'vendor';
    const visibleSummaryCards = isVendorReport
        ? summaryCards.filter((card) =>
              ['menu_items', 'reviews', 'average_rating'].includes(card.key),
          )
        : summaryCards;

    return (
        <SiteLayout title={isVendorReport ? 'Vendor report' : 'System reports'}>
            <div className="mx-auto grid max-w-7xl gap-7 px-4 py-8 sm:px-6 lg:px-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="mb-2 text-sm font-medium text-primary">
                            {isVendorReport ? 'Vendor Admin' : 'Super Admin'}
                        </p>
                        <h1 className="text-3xl font-semibold tracking-tight">
                            {isVendorReport
                                ? 'Your vendor report'
                                : 'System reports'}
                        </h1>
                        <p className="mt-2 text-muted-foreground">
                            {isVendorReport
                                ? 'A snapshot of your stall menu and customer feedback.'
                                : 'A snapshot of registered users, active campus vendors, menus, and customer feedback.'}
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={exportReport()}>
                            <Download />
                            Export CSV
                        </Link>
                    </Button>
                </header>

                <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visibleSummaryCards.map((card) => {
                        const Icon = card.icon;
                        const value = summary[card.key] ?? 0;

                        return (
                            <article
                                key={card.key}
                                className="rounded-xl border bg-card p-5 shadow-sm"
                            >
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            {card.label}
                                        </p>
                                        <p className="mt-2 text-2xl font-semibold">
                                            {card.format
                                                ? card.format(value)
                                                : value}
                                        </p>
                                    </div>
                                    <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <Icon className="size-5" />
                                    </span>
                                </div>
                            </article>
                        );
                    })}
                    <article className="rounded-xl border bg-card p-5 shadow-sm">
                        <p className="text-sm text-muted-foreground">
                            Menu availability
                        </p>
                        <p className="mt-2 text-2xl font-semibold">
                            {summary.available_menu_items ?? 0}
                            <span className="ml-2 text-sm font-normal text-muted-foreground">
                                of {summary.menu_items ?? 0} available
                            </span>
                        </p>
                    </article>
                    {!isVendorReport && (
                        <article className="rounded-xl border bg-card p-5 shadow-sm">
                            <p className="text-sm text-muted-foreground">
                                Inactive vendors
                            </p>
                            <p className="mt-2 text-2xl font-semibold">
                                {summary.inactive_vendors ?? 0}
                            </p>
                        </article>
                    )}
                </section>

                <section className="rounded-xl border bg-card p-5 md:p-6">
                    <div className="mb-4">
                        <h2 className="text-lg font-semibold">
                            {isVendorReport
                                ? 'Your stall performance'
                                : 'Top rated active vendors'}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {isVendorReport
                                ? 'Ratings and reviews for your assigned stall.'
                                : 'Ranked by customer rating and number of reviews.'}
                        </p>
                    </div>
                    {topVendors.length > 0 ? (
                        <div className="divide-y">
                            {topVendors.map((vendor, index) => (
                                <div
                                    key={vendor.id}
                                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-8 items-center justify-center rounded-full bg-muted text-sm font-medium">
                                            {index + 1}
                                        </span>
                                        <span className="font-medium">
                                            {vendor.name}
                                        </span>
                                    </div>
                                    <span className="text-sm text-muted-foreground">
                                        {vendor.average_rating
                                            ? `${vendor.average_rating.toFixed(1)} / 5`
                                            : 'No ratings'}
                                        {' · '}
                                        {vendor.reviews_count}{' '}
                                        {vendor.reviews_count === 1
                                            ? 'review'
                                            : 'reviews'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="py-5 text-sm text-muted-foreground">
                            Active vendors and customer feedback will appear
                            here.
                        </p>
                    )}
                </section>

                <section className="grid gap-4 rounded-xl border bg-card p-5 md:p-6">
                    <div>
                        <h2 className="text-lg font-semibold">
                            {isVendorReport
                                ? 'Your menu listings'
                                : 'Menu listings'}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {isVendorReport
                                ? 'Menu items for your assigned stall.'
                                : 'The latest 50 menu records across campus vendors.'}
                        </p>
                    </div>
                    {menuListings.length > 0 ? (
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {menuListings.map((item) => (
                                <article
                                    key={item.id}
                                    className="grid gap-2 rounded-lg border p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <h3 className="font-medium">
                                            {item.name}
                                        </h3>
                                        <span
                                            className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${
                                                item.is_available
                                                    ? 'bg-green-500/10 text-green-700 dark:text-green-300'
                                                    : 'bg-muted text-muted-foreground'
                                            }`}
                                        >
                                            {item.is_available
                                                ? 'Available'
                                                : 'Unavailable'}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        {item.vendor_name}
                                        {item.category
                                            ? ` · ${item.category}`
                                            : ''}
                                    </p>
                                    <p className="text-sm font-semibold">
                                        ₱{Number(item.price).toFixed(2)}
                                    </p>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <p className="py-4 text-sm text-muted-foreground">
                            No menu listings are available for this report.
                        </p>
                    )}
                </section>

                {canViewActivities && (
                    <section className="grid gap-4 rounded-xl border bg-card p-5 md:p-6">
                        <div>
                            <h2 className="flex items-center gap-2 text-lg font-semibold">
                                <Activity className="size-5 text-primary" />
                                Recent user activities
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Recent authenticated write requests; submitted
                                form data and credentials are not recorded.
                            </p>
                        </div>
                        {activities.length > 0 ? (
                            <div className="grid divide-y">
                                {activities.map((activity) => (
                                    <article
                                        key={activity.id}
                                        className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="grid gap-1">
                                            <p className="font-medium">
                                                {activity.user_name ??
                                                    'Deleted account'}
                                                <span className="font-normal text-muted-foreground">
                                                    {' · '}
                                                    {activity.method}{' '}
                                                    {activity.route_name.replaceAll(
                                                        '.',
                                                        ' ',
                                                    )}
                                                </span>
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {activity.subject_type
                                                    ? `${activity.subject_type} #${activity.subject_id}`
                                                    : 'System action'}
                                                {' · '}
                                                HTTP {activity.status_code}
                                            </p>
                                        </div>
                                        <time className="text-sm text-muted-foreground">
                                            {activity.created_at}
                                        </time>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <p className="py-4 text-sm text-muted-foreground">
                                No user activities have been recorded yet.
                            </p>
                        )}
                    </section>
                )}
            </div>
        </SiteLayout>
    );
}
