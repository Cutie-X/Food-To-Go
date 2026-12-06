import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Sparkles, User as UserIcon, Utensils } from 'lucide-react';
import type { ReactNode } from 'react';

import { index as reviewsIndex } from '@/actions/App/Http/Controllers/ReviewController';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { dashboard, home, login, register } from '@/routes';
import { index as browseFood } from '@/routes/catalog/food';
import { index as browseVendors } from '@/routes/catalog/vendors';

type SitePageProps = {
    auth: {
        user: {
            id: number;
            name: string;
            roles?: string[];
            permissions?: string[];
        } | null;
    };
    name: string;
};

export default function SiteLayout({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    const { auth, name } = usePage<SitePageProps>().props;
    const user = auth.user;

    const canBrowseVendors = !user || user.permissions?.includes('vendors.browse');
    const canBrowseFood = !user || user.permissions?.includes('food.browse');
    const canViewReviews = user?.permissions?.includes('reviews.view');
    const canViewDashboard = user?.permissions?.includes('dashboard.view');

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
            <Head title={title} />

            <header className="sticky top-0 z-20 border-b border-sky-500/20 bg-background/95 backdrop-blur shadow-sm">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                    <Link
                        href={home()}
                        className="flex shrink-0 items-center gap-2.5 font-bold tracking-tight text-foreground transition-opacity hover:opacity-90"
                    >
                        <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-600 via-cyan-500 to-indigo-600 p-2 text-white shadow-md shadow-sky-500/20">
                            <AppLogoIcon className="size-5 stroke-[2.2]" />
                        </div>
                        <div className="flex flex-col">
                            <span className="leading-tight">{name || 'Food to Go'}</span>
                            <span className="text-[10px] font-medium text-sky-600 dark:text-sky-400">Campus Stalls & Menu</span>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
                        {canBrowseVendors && (
                            <Link
                                href={browseVendors()}
                                className="text-muted-foreground transition-colors hover:text-sky-600 dark:hover:text-sky-400"
                            >
                                Food Stalls
                            </Link>
                        )}
                        {canBrowseFood && (
                            <Link
                                href={browseFood()}
                                className="text-muted-foreground transition-colors hover:text-sky-600 dark:hover:text-sky-400"
                            >
                                Browse Menu
                            </Link>
                        )}
                        {canViewReviews && (
                            <Link
                                href={reviewsIndex()}
                                className="text-muted-foreground transition-colors hover:text-sky-600 dark:hover:text-sky-400"
                            >
                                Reviews
                            </Link>
                        )}
                    </nav>

                    <div className="flex items-center gap-2.5">
                        {user ? (
                            canViewDashboard ? (
                                <Button asChild size="sm" className="bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm hover:from-sky-500 hover:to-indigo-500">
                                    <Link href={dashboard()}>
                                        Dashboard
                                        <ArrowRight className="size-3.5 ml-1" />
                                    </Link>
                                </Button>
                            ) : (
                                <Button asChild size="sm" variant="outline">
                                    <Link href="/settings/profile">
                                        <UserIcon className="size-3.5 mr-1" />
                                        Profile
                                    </Link>
                                </Button>
                            )
                        ) : (
                            <>
                                <Button asChild variant="ghost" size="sm" className="hover:text-sky-600 dark:hover:text-sky-400">
                                    <Link href={login()}>Log in</Link>
                                </Button>
                                <Button asChild size="sm" className="bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm hover:from-sky-500 hover:to-indigo-500">
                                    <Link href={register()}>Sign up</Link>
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <main className="flex-1">{children}</main>

            <footer className="border-t border-sky-500/10 bg-muted/20 py-8">
                <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2">
                        <span className="flex size-6 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
                            <Utensils className="size-3.5" />
                        </span>
                        <span className="font-medium text-foreground">Food to Go</span>
                        <span>· Campus food finder and ordering platform</span>
                    </div>
                    <div className="flex items-center gap-6 text-xs">
                        {canBrowseVendors && (
                            <Link href={browseVendors()} className="transition-colors hover:text-sky-600 dark:hover:text-sky-400">
                                Food Stalls
                            </Link>
                        )}
                        {canBrowseFood && (
                            <Link href={browseFood()} className="transition-colors hover:text-sky-600 dark:hover:text-sky-400">
                                Campus Menu
                            </Link>
                        )}
                        {canViewReviews && (
                            <Link href={reviewsIndex()} className="transition-colors hover:text-sky-600 dark:hover:text-sky-400">
                                Reviews
                            </Link>
                        )}
                    </div>
                </div>
            </footer>
        </div>
    );
}
