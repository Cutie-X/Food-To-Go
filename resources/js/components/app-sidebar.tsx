import { Link, usePage } from '@inertiajs/react';
import {
    BarChart3,
    ChevronRight,
    Database,
    KeyRound,
    LayoutGrid,
    MapPin,
    MessageSquare,
    Settings,
    ShieldCheck,
    Users,
    Utensils,
} from 'lucide-react';
import { useState } from 'react';

import {
    food as browseFood,
    vendors as browseVendors,
} from '@/actions/App/Http/Controllers/CatalogController';
import { index as databaseMaintenanceIndex } from '@/actions/App/Http/Controllers/DatabaseMaintenanceController';
import { index as reportsIndex } from '@/actions/App/Http/Controllers/ReportsController';
import { index as reviewsIndex } from '@/actions/App/Http/Controllers/ReviewController';
import { index as usersIndex } from '@/actions/App/Http/Controllers/UserController';
import { index as vendorsIndex } from '@/actions/App/Http/Controllers/VendorController';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavUser } from '@/components/nav-user';

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';

import type { NavItem } from '@/types';

type AuthUser = {
    id: number;
    name: string;
    email: string;
    roles: string[];
    permissions: string[];
};

type AuthData = {
    user: AuthUser | null;
};

type AppPageProps = {
    auth: AuthData;
};

type PermissionNavItem = NavItem & {
    permission?: string;
};

/*
|--------------------------------------------------------------------------
| Navigation URL Helper
|--------------------------------------------------------------------------
*/

function getHref(item: NavItem): string {
    if (typeof item.href === 'string') {
        return item.href;
    }

    return typeof item.href === 'object' && 'url' in item.href
        ? item.href.url
        : '';
}

/*
|--------------------------------------------------------------------------
| Persistent Collapsible State
|--------------------------------------------------------------------------
*/

function getStoredBoolean(key: string): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    const storedValue = window.sessionStorage.getItem(key);

    return storedValue === 'true';
}

/*
|--------------------------------------------------------------------------
| App Sidebar
|--------------------------------------------------------------------------
*/

export function AppSidebar() {
    const page = usePage<AppPageProps>();

    /*
    |--------------------------------------------------------------------------
    | Auth
    |--------------------------------------------------------------------------
    */

    const auth = page.props.auth;
    const user = auth.user;
    const url = page.url;

    /*
    |--------------------------------------------------------------------------
    | Permission Check
    |--------------------------------------------------------------------------
    */

    const hasPermission = (permission: string): boolean => {
        if (!user) {
            return false;
        }

        return user.permissions.includes(permission);
    };

    /*
    |--------------------------------------------------------------------------
    | Collapsible State
    |--------------------------------------------------------------------------
    |
    | Each section has its own independent state.
    |
    | sessionStorage keeps the state when Inertia navigates between pages.
    |
    | Initial state is closed when no previous state has been saved.
    |--------------------------------------------------------------------------
    */

    const [administrationOpen, setAdministrationOpen] = useState<boolean>(() =>
        getStoredBoolean('food-to-go-administration-open'),
    );

    const [foodManagementOpen, setFoodManagementOpen] = useState<boolean>(() =>
        getStoredBoolean('food-to-go-food-management-open'),
    );

    /*
    |--------------------------------------------------------------------------
    | Administration Toggle
    |--------------------------------------------------------------------------
    */

    const handleAdministrationOpenChange = (open: boolean): void => {
        setAdministrationOpen(open);

        if (typeof window !== 'undefined') {
            window.sessionStorage.setItem(
                'food-to-go-administration-open',
                String(open),
            );
        }
    };

    /*
    |--------------------------------------------------------------------------
    | Food Management Toggle
    |--------------------------------------------------------------------------
    */

    const handleFoodManagementOpenChange = (open: boolean): void => {
        setFoodManagementOpen(open);

        if (typeof window !== 'undefined') {
            window.sessionStorage.setItem(
                'food-to-go-food-management-open',
                String(open),
            );
        }
    };

    /*
    |--------------------------------------------------------------------------
    | Administration Navigation
    |--------------------------------------------------------------------------
    */

    const administrationItems: PermissionNavItem[] = [
        {
            title: 'Users',
            href: usersIndex(),
            icon: Users,
            permission: 'users.view',
        },
        {
            title: 'Vendors',
            href: vendorsIndex(),
            icon: MapPin,
            permission: 'vendors.view',
        },
        {
            title: 'Roles',
            href: '/roles',
            icon: ShieldCheck,
            permission: 'settings.manage_roles',
        },
        {
            title: 'Permissions',
            href: '/permissions',
            icon: KeyRound,
            permission: 'settings.manage_permissions',
        },
    ];

    const visibleAdministrationItems = administrationItems.filter((item) =>
        item.permission ? hasPermission(item.permission) : true,
    );

    /*
    |--------------------------------------------------------------------------
    | Food Management Navigation
    |--------------------------------------------------------------------------
    */

    const foodManagementItems: PermissionNavItem[] = [
        {
            title: 'Browse Vendors',
            href: browseVendors(),
            icon: MapPin,
            permission: 'vendors.browse',
        },
        {
            title: 'Find Food',
            href: browseFood(),
            icon: Utensils,
            permission: 'food.browse',
        },
        {
            title: 'Reviews',
            href: reviewsIndex(),
            icon: MessageSquare,
            permission: 'reviews.view',
        },
    ];

    const visibleFoodManagementItems = foodManagementItems.filter((item) =>
        item.permission ? hasPermission(item.permission) : true,
    );

    /*
    |--------------------------------------------------------------------------
    | Dashboard
    |--------------------------------------------------------------------------
    */

    const canViewDashboard = hasPermission('dashboard.view');

    /*
    |--------------------------------------------------------------------------
    | Reports
    |--------------------------------------------------------------------------
    */

    const canViewReports =
        hasPermission('reports.view') ||
        hasPermission('reports.view_vendor_reports');

    /*
    |--------------------------------------------------------------------------
    | Footer
    |--------------------------------------------------------------------------
    */

    const footerNavItems: NavItem[] = [];

    if (
        hasPermission('settings.view') ||
        hasPermission('profile.view') ||
        hasPermission('theme.view')
    ) {
        footerNavItems.push({
            title: 'Settings',
            href: '/settings/profile',
            icon: Settings,
        });
    }

    /*
    |--------------------------------------------------------------------------
    | Render
    |--------------------------------------------------------------------------
    */

    return (
        <Sidebar collapsible="icon" variant="inset">
            {/* =========================================================
                HEADER
            ========================================================= */}

            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {/* =========================================================
                CONTENT
            ========================================================= */}

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Platform</SidebarGroupLabel>

                    <SidebarMenu>
                        {/* =================================================
                            DASHBOARD
                        ================================================= */}

                        {canViewDashboard && (
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    tooltip="Dashboard"
                                    isActive={url === '/dashboard'}
                                >
                                    <Link href="/dashboard">
                                        <LayoutGrid />

                                        <span>Dashboard</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        )}

                        {/* =================================================
                            ADMINISTRATION
                        ================================================= */}

                        {visibleAdministrationItems.length > 0 && (
                            <Collapsible
                                open={administrationOpen}
                                onOpenChange={handleAdministrationOpenChange}
                                className="group/collapsible"
                            >
                                <SidebarMenuItem>
                                    <CollapsibleTrigger asChild>
                                        <SidebarMenuButton tooltip="Administration">
                                            <ShieldCheck />

                                            <span>Administration</span>

                                            <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                        </SidebarMenuButton>
                                    </CollapsibleTrigger>

                                    <CollapsibleContent>
                                        <SidebarMenuSub>
                                            {visibleAdministrationItems.map(
                                                (item) => {
                                                    const Icon = item.icon;

                                                    const href = getHref(item);

                                                    return (
                                                        <SidebarMenuSubItem
                                                            key={item.title}
                                                        >
                                                            <SidebarMenuSubButton
                                                                asChild
                                                                size="sm"
                                                                isActive={
                                                                    href !==
                                                                        '' &&
                                                                    url.startsWith(
                                                                        href,
                                                                    )
                                                                }
                                                            >
                                                                <Link
                                                                    href={
                                                                        item.href
                                                                    }
                                                                >
                                                                    {Icon && (
                                                                        <Icon />
                                                                    )}

                                                                    <span>
                                                                        {
                                                                            item.title
                                                                        }
                                                                    </span>
                                                                </Link>
                                                            </SidebarMenuSubButton>
                                                        </SidebarMenuSubItem>
                                                    );
                                                },
                                            )}
                                        </SidebarMenuSub>
                                    </CollapsibleContent>
                                </SidebarMenuItem>
                            </Collapsible>
                        )}

                        {/* =================================================
                            FOOD MANAGEMENT
                        ================================================= */}

                        {visibleFoodManagementItems.length > 0 && (
                            <Collapsible
                                open={foodManagementOpen}
                                onOpenChange={handleFoodManagementOpenChange}
                                className="group/collapsible"
                            >
                                <SidebarMenuItem>
                                    <CollapsibleTrigger asChild>
                                        <SidebarMenuButton tooltip="Food Management">
                                            <Utensils />

                                            <span>Food Management</span>

                                            <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                        </SidebarMenuButton>
                                    </CollapsibleTrigger>

                                    <CollapsibleContent>
                                        <SidebarMenuSub>
                                            {visibleFoodManagementItems.map(
                                                (item) => {
                                                    const Icon = item.icon;

                                                    const href = getHref(item);

                                                    return (
                                                        <SidebarMenuSubItem
                                                            key={item.title}
                                                        >
                                                            <SidebarMenuSubButton
                                                                asChild
                                                                size="sm"
                                                                isActive={
                                                                    href !==
                                                                        '' &&
                                                                    url.startsWith(
                                                                        href,
                                                                    )
                                                                }
                                                            >
                                                                <Link
                                                                    href={
                                                                        item.href
                                                                    }
                                                                >
                                                                    {Icon && (
                                                                        <Icon />
                                                                    )}

                                                                    <span>
                                                                        {
                                                                            item.title
                                                                        }
                                                                    </span>
                                                                </Link>
                                                            </SidebarMenuSubButton>
                                                        </SidebarMenuSubItem>
                                                    );
                                                },
                                            )}
                                        </SidebarMenuSub>
                                    </CollapsibleContent>
                                </SidebarMenuItem>
                            </Collapsible>
                        )}

                        {/* =================================================
                            REPORTS
                        ================================================= */}

                        {canViewReports && (
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    tooltip="Reports"
                                    isActive={url.startsWith('/reports')}
                                >
                                    <Link href={reportsIndex()}>
                                        <BarChart3 />

                                        <span>Reports</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        )}
                        {hasPermission('settings.manage_system') && (
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    tooltip="Database Status"
                                    isActive={url.startsWith(
                                        '/database-maintenance',
                                    )}
                                >
                                    <Link href={databaseMaintenanceIndex()}>
                                        <Database />
                                        <span>Database Status</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        )}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            {/* =========================================================
                FOOTER
            ========================================================= */}

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />

                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
