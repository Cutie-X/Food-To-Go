import { Head, Link, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    ArrowRight,
    BarChart3,
    Database,
    KeyRound,
    MapPin,
    MessageSquare,
    MessageSquareText,
    Package,
    Plus,
    Search,
    Settings,
    Shield,
    ShieldCheck,
    Sparkles,
    Star,
    Store,
    Users,
    Utensils,
} from 'lucide-react';

import {
    food as browseFood,
    foodItem as browseFoodItem,
    vendor as browseVendor,
    vendors as browseVendors,
} from '@/actions/App/Http/Controllers/CatalogController';
import { index as databaseMaintenanceIndex } from '@/actions/App/Http/Controllers/DatabaseMaintenanceController';
import {
    create as foodItemCreate,
    index as foodItemsIndex,
} from '@/actions/App/Http/Controllers/FoodItemController';
import { index as reportsIndex } from '@/actions/App/Http/Controllers/ReportsController';
import { index as reviewsIndex } from '@/actions/App/Http/Controllers/ReviewController';
import { edit as profileEdit } from '@/actions/App/Http/Controllers/Settings/ProfileController';
import { index as usersIndex } from '@/actions/App/Http/Controllers/UserController';
import {
    create as vendorCreate,
    index as vendorsIndex,
} from '@/actions/App/Http/Controllers/VendorController';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type DashboardProps = {
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
            roles: string[];
            permissions: string[];
        };
    };
    primaryRole?: string;
    userPermissions?: string[];
    analytics: {
        metrics: {
            scope: 'system' | 'vendor' | 'customer';
            total_users?: number;
            total_vendors?: number;
            active_vendors?: number;
            inactive_vendors?: number;
            total_food_items?: number;
            available_food_items?: number;
            total_reviews?: number;
            average_rating?: number;
            total_menu_items?: number;
            available_menu_items?: number;
            unavailable_menu_items?: number;
            pending_responses?: number;
            vendor_name?: string;
            is_active?: boolean;
            open_vendors?: number;
            available_dishes?: number;
            my_reviews_count?: number;
            my_average_rating?: number;
        };
        category_distribution: {
            name: string;
            count: number;
            percentage: number;
        }[];
        rating_breakdown: {
            star: number;
            count: number;
            percentage: number;
        }[];
        top_vendors: {
            id: number;
            name: string;
            location: string;
            rating: number;
            reviews_count: number;
            available_items_count: number;
        }[];
        recent_reviews: {
            id: number;
            rating: number;
            comment: string | null;
            response: string | null;
            created_at: string;
            user_name: string;
            vendor_name: string;
            food_name?: string | null;
        }[];
        featured_dishes: {
            id: number;
            name: string;
            category: string | null;
            price: string;
            vendor_name: string;
            vendor_location: string;
            rating: number;
            reviews_count: number;
        }[];
        recent_activities: {
            id: number;
            user_name: string;
            route_name: string;
            method: string;
            status_code: number;
            time: string;
        }[];
        assigned_vendor: {
            id: number;
            name: string;
            location: string;
            is_active: boolean;
            description: string | null;
        } | null;
    };
};

type ModuleCard = {
    title: string;
    description: string;
    permission: string | string[];
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    accentClass: string;
    badgeText?: string;
};

const modules: ModuleCard[] = [
    {
        title: 'Browse Stalls',
        description:
            'Explore campus food stalls, opening status, and locations.',
        permission: 'vendors.browse',
        href: browseVendors.url(),
        icon: Store,
        accentClass:
            'from-sky-500/20 to-cyan-500/20 text-sky-600 dark:text-sky-400',
    },
    {
        title: 'Find Food',
        description: 'Search campus dishes by category, vendor, and price.',
        permission: 'food.browse',
        href: browseFood.url(),
        icon: Utensils,
        accentClass:
            'from-cyan-500/20 to-teal-500/20 text-cyan-600 dark:text-cyan-400',
    },
    {
        title: 'Menu Management',
        description:
            'Manage campus food items, pricing, categories, and photos.',
        permission: 'food.view',
        href: foodItemsIndex.url(),
        icon: Package,
        accentClass:
            'from-indigo-500/20 to-blue-500/20 text-indigo-600 dark:text-indigo-400',
    },
    {
        title: 'Vendor Management',
        description:
            'Manage campus vendors, stall accounts, and administrators.',
        permission: 'vendors.view',
        href: vendorsIndex.url(),
        icon: MapPin,
        accentClass:
            'from-blue-500/20 to-indigo-500/20 text-blue-600 dark:text-blue-400',
    },
    {
        title: 'User Management',
        description:
            'Manage campus accounts, role assignments, and permissions.',
        permission: 'users.view',
        href: usersIndex.url(),
        icon: Users,
        accentClass:
            'from-teal-500/20 to-emerald-500/20 text-teal-600 dark:text-teal-400',
    },
    {
        title: 'Role Management',
        description: 'Configure system roles and permission sets.',
        permission: 'settings.manage_roles',
        href: '/roles',
        icon: ShieldCheck,
        accentClass:
            'from-violet-500/20 to-indigo-500/20 text-violet-600 dark:text-violet-400',
    },
    {
        title: 'Permissions Directory',
        description: 'Inspect granular system capability tokens.',
        permission: 'settings.manage_permissions',
        href: '/permissions',
        icon: KeyRound,
        accentClass:
            'from-purple-500/20 to-pink-500/20 text-purple-600 dark:text-purple-400',
    },
    {
        title: 'Reviews & Feedback',
        description:
            'Read student ratings, moderate feedback, and post responses.',
        permission: 'reviews.view',
        href: reviewsIndex.url(),
        icon: MessageSquareText,
        accentClass:
            'from-amber-500/20 to-orange-500/20 text-amber-600 dark:text-amber-400',
    },
    {
        title: 'Reports & Export',
        description: 'Generate operational reports and export CSV audit data.',
        permission: ['reports.view', 'reports.view_vendor_reports'],
        href: reportsIndex.url(),
        icon: BarChart3,
        accentClass:
            'from-sky-500/20 to-blue-500/20 text-sky-600 dark:text-sky-400',
    },
    {
        title: 'Database Status',
        description: 'Check database connectivity and migration integrity.',
        permission: 'settings.manage_system',
        href: databaseMaintenanceIndex.url(),
        icon: Database,
        accentClass:
            'from-slate-500/20 to-zinc-500/20 text-slate-600 dark:text-slate-400',
    },
    {
        title: 'Profile Settings',
        description:
            'Customize security credentials, password, and theme colors.',
        permission: ['profile.view', 'settings.view'],
        href: profileEdit.url(),
        icon: Settings,
        accentClass:
            'from-cyan-500/20 to-sky-500/20 text-cyan-600 dark:text-cyan-400',
    },
];

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
    },
];

export default function Dashboard() {
    const { auth, analytics, primaryRole } = usePage<DashboardProps>().props;
    const user = auth.user;

    const hasPermission = (permission: string): boolean => {
        return user.permissions?.includes(permission) ?? false;
    };

    const availableModules = modules.filter((module) =>
        Array.isArray(module.permission)
            ? module.permission.some(hasPermission)
            : hasPermission(module.permission),
    );

    const metrics = analytics?.metrics ?? { scope: 'customer' };
    const isVendorScope = metrics.scope === 'vendor';
    const isSystemScope = metrics.scope === 'system';

    return (
        <>
            <Head title="Food to Go Dashboard" />

            <div className="flex min-h-full flex-col gap-6 p-4 md:p-6 lg:p-8">
                {/* =========================================================
                    HERO / WELCOME BANNER (Cool Indigo-Cyan-Sky Palette)
                ========================================================= */}
                <div className="relative overflow-hidden rounded-2xl border border-sky-500/20 bg-gradient-to-r from-sky-500/10 via-cyan-500/5 to-indigo-500/10 p-6 shadow-sm backdrop-blur">
                    <div className="pointer-events-none absolute -top-12 -right-12 size-64 rounded-full bg-cyan-500/10 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-12 -left-12 size-64 rounded-full bg-indigo-500/10 blur-3xl" />

                    <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-600 dark:text-sky-400">
                                    <Sparkles className="size-3.5" />
                                    Food to Go Platform
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                                    <Shield className="size-3" />
                                    {primaryRole || user.roles?.[0] || 'Member'}
                                </span>
                                {analytics?.assigned_vendor && (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                        <Store className="size-3" />
                                        {analytics.assigned_vendor.name}
                                    </span>
                                )}
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                Welcome back, {user.name}
                            </h1>

                            <p className="max-w-2xl text-sm text-muted-foreground">
                                {isVendorScope
                                    ? `Manage your campus stall '${metrics.vendor_name}', keep your menu updated, and review customer ratings.`
                                    : isSystemScope
                                      ? 'System-wide analytics, vendor management, campus menus, and role permissions.'
                                      : 'Discover campus food stalls, check today’s available dishes, compare prices, and share reviews.'}
                            </p>
                        </div>

                        {/* Quick Header Actions */}
                        <div className="flex flex-wrap items-center gap-2">
                            {hasPermission('food.browse') && (
                                <Button
                                    asChild
                                    size="sm"
                                    className="bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm hover:from-sky-500 hover:to-indigo-500"
                                >
                                    <Link href={browseFood.url()}>
                                        <Search className="size-4" />
                                        Find Food
                                    </Link>
                                </Button>
                            )}

                            {hasPermission('food.create') && (
                                <Button
                                    asChild
                                    size="sm"
                                    variant="outline"
                                    className="border-sky-500/30 hover:bg-sky-500/10"
                                >
                                    <Link href={foodItemCreate.url()}>
                                        <Plus className="size-4" />
                                        Add Dish
                                    </Link>
                                </Button>
                            )}

                            {hasPermission('vendors.create') && (
                                <Button
                                    asChild
                                    size="sm"
                                    variant="outline"
                                    className="border-indigo-500/30 hover:bg-indigo-500/10"
                                >
                                    <Link href={vendorCreate.url()}>
                                        <Plus className="size-4" />
                                        Add Stall
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* =========================================================
                    HIGH-LEVEL KPI METRIC CARDS (Cool Analytics)
                ========================================================= */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Metric 1 */}
                    {isSystemScope && (
                        <div className="relative overflow-hidden rounded-xl border border-sky-500/20 bg-card p-5 shadow-sm transition-all hover:border-sky-500/40">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                    Total Users
                                </span>
                                <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                                    <Users className="size-5" />
                                </div>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-bold tracking-tight">
                                    {metrics.total_users ?? 0}
                                </span>
                                <span className="text-xs text-sky-600 dark:text-sky-400">
                                    Registered
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Campus students, vendors & admins
                            </p>
                        </div>
                    )}

                    {isVendorScope && (
                        <div className="relative overflow-hidden rounded-xl border border-sky-500/20 bg-card p-5 shadow-sm transition-all hover:border-sky-500/40">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                    My Stall Status
                                </span>
                                <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                                    <Store className="size-5" />
                                </div>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-2xl font-bold tracking-tight">
                                    {metrics.is_active
                                        ? 'Open & Active'
                                        : 'Paused'}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {metrics.vendor_name}
                            </p>
                        </div>
                    )}

                    {!isSystemScope && !isVendorScope && (
                        <div className="relative overflow-hidden rounded-xl border border-sky-500/20 bg-card p-5 shadow-sm transition-all hover:border-sky-500/40">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                    Open Stalls
                                </span>
                                <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                                    <Store className="size-5" />
                                </div>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-bold tracking-tight">
                                    {metrics.open_vendors ?? 0}
                                </span>
                                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                    Ready for Orders
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Campus food stalls currently serving
                            </p>
                        </div>
                    )}

                    {/* Metric 2: Vendors / Menu Items */}
                    {isSystemScope && (
                        <div className="relative overflow-hidden rounded-xl border border-cyan-500/20 bg-card p-5 shadow-sm transition-all hover:border-cyan-500/40">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                    Campus Vendors
                                </span>
                                <div className="flex size-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                                    <Store className="size-5" />
                                </div>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-bold tracking-tight">
                                    {metrics.total_vendors ?? 0}
                                </span>
                                <span className="inline-flex items-center rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                    {metrics.active_vendors ?? 0} Active
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {metrics.inactive_vendors ?? 0} inactive or
                                paused
                            </p>
                        </div>
                    )}

                    {isVendorScope && (
                        <div className="relative overflow-hidden rounded-xl border border-cyan-500/20 bg-card p-5 shadow-sm transition-all hover:border-cyan-500/40">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                    Menu Items
                                </span>
                                <div className="flex size-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                                    <Package className="size-5" />
                                </div>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-bold tracking-tight">
                                    {metrics.total_menu_items ?? 0}
                                </span>
                                <span className="inline-flex items-center rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                    {metrics.available_menu_items ?? 0} In Stock
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {metrics.unavailable_menu_items ?? 0} sold out
                                items
                            </p>
                        </div>
                    )}

                    {!isSystemScope && !isVendorScope && (
                        <div className="relative overflow-hidden rounded-xl border border-cyan-500/20 bg-card p-5 shadow-sm transition-all hover:border-cyan-500/40">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                    Available Dishes
                                </span>
                                <div className="flex size-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                                    <Utensils className="size-5" />
                                </div>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-bold tracking-tight">
                                    {metrics.available_dishes ?? 0}
                                </span>
                                <span className="text-xs font-medium text-cyan-600 dark:text-cyan-400">
                                    To Go
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Dishes ready to order or grab
                            </p>
                        </div>
                    )}

                    {/* Metric 3: Food Items / Reviews */}
                    {isSystemScope && (
                        <div className="relative overflow-hidden rounded-xl border border-indigo-500/20 bg-card p-5 shadow-sm transition-all hover:border-indigo-500/40">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                    Food Items
                                </span>
                                <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                                    <Utensils className="size-5" />
                                </div>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-bold tracking-tight">
                                    {metrics.total_food_items ?? 0}
                                </span>
                                <span className="inline-flex items-center rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                    {metrics.available_food_items ?? 0}{' '}
                                    Available
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Across all campus stall menus
                            </p>
                        </div>
                    )}

                    {isVendorScope && (
                        <div className="relative overflow-hidden rounded-xl border border-amber-500/20 bg-card p-5 shadow-sm transition-all hover:border-amber-500/40">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                    Pending Responses
                                </span>
                                <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                    <MessageSquare className="size-5" />
                                </div>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-bold tracking-tight">
                                    {metrics.pending_responses ?? 0}
                                </span>
                                <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                                    Needs Reply
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Customer reviews awaiting response
                            </p>
                        </div>
                    )}

                    {!isSystemScope && !isVendorScope && (
                        <div className="relative overflow-hidden rounded-xl border border-indigo-500/20 bg-card p-5 shadow-sm transition-all hover:border-indigo-500/40">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                    My Reviews
                                </span>
                                <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                                    <MessageSquareText className="size-5" />
                                </div>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-bold tracking-tight">
                                    {metrics.my_reviews_count ?? 0}
                                </span>
                                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                                    Submitted
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Feedback provided on food stalls
                            </p>
                        </div>
                    )}

                    {/* Metric 4: Ratings */}
                    <div className="relative overflow-hidden rounded-xl border border-emerald-500/20 bg-card p-5 shadow-sm transition-all hover:border-emerald-500/40">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">
                                {isVendorScope
                                    ? 'Stall Rating'
                                    : isSystemScope
                                      ? 'Campus Rating'
                                      : 'Community Score'}
                            </span>
                            <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                <Star className="size-5 fill-current" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-3xl font-bold tracking-tight">
                                {isVendorScope
                                    ? metrics.average_rating || '5.0'
                                    : isSystemScope
                                      ? metrics.average_rating || '5.0'
                                      : metrics.my_average_rating || '5.0'}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                / 5.0
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {isVendorScope
                                ? `${metrics.total_reviews ?? 0} customer reviews received`
                                : isSystemScope
                                  ? `${metrics.total_reviews ?? 0} total platform reviews`
                                  : 'Average star rating feedback'}
                        </p>
                    </div>
                </div>

                {/* =========================================================
                    ANALYTICS CHARTS & INSIGHTS (Cool Visualizations)
                ========================================================= */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Category Distribution Chart */}
                    <div className="rounded-xl border border-sky-500/20 bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between border-b pb-4">
                            <div>
                                <h3 className="font-semibold tracking-tight">
                                    Menu Category Breakdown
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    Distribution of dishes and items by culinary
                                    category
                                </p>
                            </div>
                            <div className="rounded-lg bg-sky-500/10 p-2 text-sky-600 dark:text-sky-400">
                                <Utensils className="size-4" />
                            </div>
                        </div>

                        <div className="mt-5 space-y-4">
                            {analytics?.category_distribution &&
                            analytics.category_distribution.length > 0 ? (
                                analytics.category_distribution.map(
                                    (cat, idx) => (
                                        <div
                                            key={cat.name}
                                            className="space-y-1.5"
                                        >
                                            <div className="flex items-center justify-between text-xs font-medium">
                                                <span className="text-foreground">
                                                    {cat.name}
                                                </span>
                                                <span className="text-muted-foreground">
                                                    {cat.count} items (
                                                    {cat.percentage}%)
                                                </span>
                                            </div>
                                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted/60">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ${
                                                        idx % 3 === 0
                                                            ? 'bg-gradient-to-r from-sky-500 to-cyan-500'
                                                            : idx % 3 === 1
                                                              ? 'bg-gradient-to-r from-cyan-500 to-teal-500'
                                                              : 'bg-gradient-to-r from-indigo-500 to-sky-500'
                                                    }`}
                                                    style={{
                                                        width: `${Math.max(cat.percentage, 4)}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ),
                                )
                            ) : (
                                <div className="py-8 text-center text-sm text-muted-foreground">
                                    No category data available yet.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Star Rating Breakdown Chart */}
                    <div className="rounded-xl border border-indigo-500/20 bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between border-b pb-4">
                            <div>
                                <h3 className="font-semibold tracking-tight">
                                    Satisfaction & Rating Spread
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    Community feedback breakdown from 1 to 5
                                    stars
                                </p>
                            </div>
                            <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600 dark:text-amber-400">
                                <Star className="size-4 fill-current" />
                            </div>
                        </div>

                        <div className="mt-5 space-y-3.5">
                            {analytics?.rating_breakdown &&
                            analytics.rating_breakdown.length > 0 ? (
                                analytics.rating_breakdown.map((rating) => (
                                    <div
                                        key={rating.star}
                                        className="flex items-center gap-3 text-xs"
                                    >
                                        <div className="flex w-12 items-center gap-1 font-semibold text-foreground">
                                            <span>{rating.star}</span>
                                            <Star className="size-3.5 fill-amber-400 text-amber-400" />
                                        </div>
                                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted/60">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-cyan-500 transition-all duration-500"
                                                style={{
                                                    width: `${Math.max(rating.percentage, rating.count > 0 ? 5 : 0)}%`,
                                                }}
                                            />
                                        </div>
                                        <span className="w-12 text-right font-medium text-muted-foreground">
                                            {rating.count}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="py-8 text-center text-sm text-muted-foreground">
                                    No customer rating breakdown yet.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* =========================================================
                    DYNAMIC HIGHLIGHT: TOP STALLS OR FEATURED FOOD
                ========================================================= */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Leaderboard or Featured Food Column */}
                    <div className="rounded-xl border border-cyan-500/20 bg-card p-5 shadow-sm lg:col-span-2">
                        <div className="flex items-center justify-between border-b pb-4">
                            <div>
                                <h3 className="font-semibold tracking-tight">
                                    {isVendorScope
                                        ? 'Recent Customer Feedback'
                                        : 'Top Rated Campus Food Stalls'}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    {isVendorScope
                                        ? 'Latest reviews left by students and campus diners'
                                        : 'Highest rated stalls based on student & campus ratings'}
                                </p>
                            </div>

                            {hasPermission('vendors.browse') && (
                                <Button
                                    asChild
                                    variant="ghost"
                                    size="sm"
                                    className="text-sky-600 hover:text-sky-500 dark:text-sky-400"
                                >
                                    <Link href={browseVendors.url()}>
                                        View all
                                        <ArrowRight className="size-3.5" />
                                    </Link>
                                </Button>
                            )}
                        </div>

                        {/* Stalls List */}
                        {!isVendorScope &&
                            analytics?.top_vendors &&
                            analytics.top_vendors.length > 0 && (
                                <div className="mt-4 divide-y">
                                    {analytics.top_vendors.map((stall, i) => (
                                        <div
                                            key={stall.id}
                                            className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-8 items-center justify-center rounded-lg bg-sky-500/10 text-xs font-bold text-sky-600 dark:text-sky-400">
                                                    #{i + 1}
                                                </div>
                                                <div>
                                                    <Link
                                                        href={browseVendor.url(
                                                            stall.id,
                                                        )}
                                                        className="text-sm font-medium text-foreground transition-colors hover:text-sky-600 dark:hover:text-sky-400"
                                                    >
                                                        {stall.name}
                                                    </Link>
                                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                        <MapPin className="size-3" />
                                                        <span>
                                                            {stall.location}
                                                        </span>
                                                        <span>•</span>
                                                        <span>
                                                            {
                                                                stall.available_items_count
                                                            }{' '}
                                                            items ready
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                                                    <Star className="size-3.5 fill-current" />
                                                    {stall.rating.toFixed(1)}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    ({stall.reviews_count})
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                        {/* Vendor Admin Reviews View */}
                        {isVendorScope && (
                            <div className="mt-4 divide-y">
                                {analytics?.recent_reviews &&
                                analytics.recent_reviews.length > 0 ? (
                                    analytics.recent_reviews.map((rev) => (
                                        <div
                                            key={rev.id}
                                            className="space-y-1.5 py-3.5 first:pt-0 last:pb-0"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold">
                                                        {rev.user_name}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 text-xs text-amber-500">
                                                        <Star className="size-3 fill-current" />
                                                        {rev.rating}/5
                                                    </span>
                                                </div>
                                                <span className="text-xs text-muted-foreground">
                                                    {rev.created_at}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground italic">
                                                "
                                                {rev.comment ||
                                                    'No written comment.'}
                                                "
                                            </p>
                                            {rev.response ? (
                                                <p className="rounded-lg border border-sky-500/10 bg-sky-500/5 p-2 text-xs text-sky-600 dark:text-sky-400">
                                                    <span className="font-medium">
                                                        Your reply:
                                                    </span>{' '}
                                                    {rev.response}
                                                </p>
                                            ) : (
                                                hasPermission(
                                                    'reviews.respond',
                                                ) && (
                                                    <Link
                                                        href={reviewsIndex.url()}
                                                        className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 hover:underline dark:text-sky-400"
                                                    >
                                                        Respond to review →
                                                    </Link>
                                                )
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-8 text-center text-sm text-muted-foreground">
                                        No reviews received for this stall yet.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Quick Audit / Activity Stream or Fast Links */}
                    <div className="rounded-xl border border-sky-500/20 bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between border-b pb-4">
                            <div>
                                <h3 className="font-semibold tracking-tight">
                                    {hasPermission('activity.view')
                                        ? 'Recent Activity'
                                        : 'Campus Food Highlights'}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    {hasPermission('activity.view')
                                        ? 'Latest system events & actions'
                                        : 'Dishes ready to grab'}
                                </p>
                            </div>
                            <Activity className="size-4 text-sky-600 dark:text-sky-400" />
                        </div>

                        <div className="mt-4 space-y-3">
                            {hasPermission('activity.view') &&
                            analytics?.recent_activities &&
                            analytics.recent_activities.length > 0 ? (
                                analytics.recent_activities.map((act) => (
                                    <div
                                        key={act.id}
                                        className="flex items-start justify-between border-b border-border/50 pb-2.5 text-xs last:border-0"
                                    >
                                        <div className="space-y-0.5">
                                            <p className="font-medium text-foreground">
                                                {act.user_name}
                                            </p>
                                            <p className="max-w-[170px] truncate text-muted-foreground">
                                                {act.route_name}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <span className="inline-block rounded bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] text-sky-600 dark:text-sky-400">
                                                {act.method}
                                            </span>
                                            <p className="mt-0.5 text-[10px] text-muted-foreground">
                                                {act.time}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : analytics?.featured_dishes &&
                              analytics.featured_dishes.length > 0 ? (
                                analytics.featured_dishes
                                    .slice(0, 4)
                                    .map((dish) => (
                                        <div
                                            key={dish.id}
                                            className="flex items-center justify-between border-b border-border/50 py-2 text-xs last:border-0"
                                        >
                                            <div>
                                                <Link
                                                    href={browseFoodItem.url(
                                                        dish.id,
                                                    )}
                                                    className="font-medium hover:text-sky-600 dark:hover:text-sky-400"
                                                >
                                                    {dish.name}
                                                </Link>
                                                <p className="text-[11px] text-muted-foreground">
                                                    {dish.vendor_name}
                                                </p>
                                            </div>
                                            <span className="font-bold text-sky-600 dark:text-sky-400">
                                                ₱{dish.price}
                                            </span>
                                        </div>
                                    ))
                            ) : (
                                <p className="py-6 text-center text-xs text-muted-foreground">
                                    No recent activity to report.
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* =========================================================
                    AVAILABLE MODULES DIRECTORY (Strictly Permission-Gated)
                ========================================================= */}
                <div className="space-y-4">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold tracking-tight text-foreground">
                                Authorized System Modules
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Modules available strictly according to your
                                assigned role (
                                {primaryRole || user.roles?.[0] || 'User'}).
                            </p>
                        </div>

                        <span className="text-xs font-medium text-sky-600 dark:text-sky-400">
                            {availableModules.length} Modules Accessible
                        </span>
                    </div>

                    {availableModules.length > 0 ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {availableModules.map((module) => {
                                const Icon = module.icon;

                                return (
                                    <Link
                                        key={
                                            Array.isArray(module.permission)
                                                ? module.permission.join(':')
                                                : module.permission
                                        }
                                        href={module.href}
                                        prefetch
                                        className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-sky-500/20 bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-sky-500/50 hover:shadow-md"
                                    >
                                        <div>
                                            <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-gradient-to-br shadow-inner transition-transform duration-200 group-hover:scale-110">
                                                <div
                                                    className={`flex size-full items-center justify-center rounded-xl bg-gradient-to-br ${module.accentClass}`}
                                                >
                                                    <Icon className="size-5" />
                                                </div>
                                            </div>

                                            <h3 className="font-semibold text-foreground transition-colors group-hover:text-sky-600 dark:group-hover:text-sky-400">
                                                {module.title}
                                            </h3>

                                            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                                                {module.description}
                                            </p>
                                        </div>

                                        <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-sky-600 opacity-80 group-hover:opacity-100 dark:text-sky-400">
                                            <span>Open module</span>
                                            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-dashed border-sky-500/30 bg-sky-500/5 p-8 text-center">
                            <AlertCircle className="mx-auto mb-2 size-8 text-sky-500/60" />
                            <p className="font-semibold text-foreground">
                                No Accessible Modules
                            </p>
                            <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">
                                Your account does not currently have permissions
                                to view any administration modules. Contact your
                                campus administrator if you need additional
                                access.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs,
};
