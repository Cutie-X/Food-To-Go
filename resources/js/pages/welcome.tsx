import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Clock,
    MapPin,
    MessageSquareText,
    Search,
    Sparkles,
    Star,
    Store,
    Utensils,
} from 'lucide-react';

import {
    food as browseFood,
    vendors as browseVendors,
} from '@/actions/App/Http/Controllers/CatalogController';
import { Button } from '@/components/ui/button';
import SiteLayout from '@/layouts/site-layout';
import { dashboard, login, register } from '@/routes';

const features = [
    {
        icon: MapPin,
        title: 'Know Where to Go',
        description:
            'Find active campus stalls and check their exact locations before heading out between classes.',
        color: 'from-sky-500/20 to-cyan-500/20 text-sky-600 dark:text-sky-400',
    },
    {
        icon: Search,
        title: 'Find the Right Menu',
        description:
            'Search freshly prepared dishes and narrow down options by vendor, category, and student budget.',
        color: 'from-cyan-500/20 to-teal-500/20 text-cyan-600 dark:text-cyan-400',
    },
    {
        icon: Star,
        title: 'Choose With Confidence',
        description:
            'Read genuine campus ratings, see vendor responses, and share your own feedback after eating.',
        color: 'from-amber-500/20 to-orange-500/20 text-amber-600 dark:text-amber-400',
    },
];

type WelcomeProps = {
    auth?: {
        user?: {
            id: number;
            name: string;
            permissions?: string[];
        } | null;
    };
};

export default function Welcome() {
    const { auth } = usePage<WelcomeProps>().props;
    const user = auth?.user;

    return (
        <SiteLayout title="Food to Go · Campus Food Finder">
            {/* Hero Section with Cool Gradient and Floating Accents */}
            <section className="relative isolate overflow-hidden border-b border-sky-500/20 bg-gradient-to-br from-sky-500/10 via-background to-indigo-500/10 py-16 sm:py-24">
                <div className="pointer-events-none absolute -top-28 -right-20 size-96 rounded-full bg-cyan-500/15 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-28 -left-20 size-96 rounded-full bg-indigo-500/15 blur-3xl" />

                <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.2fr)_24rem] lg:items-center lg:px-8">
                    <div className="grid max-w-2xl gap-6">
                        <span className="flex w-fit items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 shadow-sm">
                            <Sparkles className="size-3.5" />
                            Food to Go · Campus Food Finder & Quick Ordering
                        </span>

                        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-foreground md:text-6xl">
                            Good food is closer than you think.
                        </h1>

                        <p className="max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
                            Discover campus food stalls, explore fresh menus,
                            compare student-friendly prices, and get your food to go without the long wait.
                        </p>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Button asChild size="lg" className="bg-gradient-to-r from-sky-600 via-cyan-600 to-indigo-600 text-white shadow-md shadow-sky-500/25 hover:from-sky-500 hover:to-indigo-500">
                                <Link href={browseFood()}>
                                    Find Food
                                    <ArrowRight className="ml-1 size-4" />
                                </Link>
                            </Button>
                            <Button asChild size="lg" variant="outline" className="border-sky-500/30 hover:bg-sky-500/10">
                                <Link href={browseVendors()}>
                                    Explore Stalls
                                </Link>
                            </Button>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                                <CheckCircle2 className="size-4 text-emerald-500" />
                                <span>Real-time stall availability</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <CheckCircle2 className="size-4 text-emerald-500" />
                                <span>Updated campus pricing</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <CheckCircle2 className="size-4 text-emerald-500" />
                                <span>Verified community reviews</span>
                            </div>
                        </div>
                    </div>

                    {/* Quick Preview Card */}
                    <div className="rounded-2xl border border-sky-500/20 bg-card/90 p-6 shadow-xl backdrop-blur sm:p-8">
                        <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/20 to-indigo-500/20 text-sky-600 dark:text-sky-400">
                            <Utensils className="size-6" />
                        </div>
                        <h2 className="mt-5 text-xl font-bold tracking-tight">
                            A simpler way to decide lunch
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                            Food to Go organizes campus vendor locations, menu items, prices, availability, and community feedback in one place.
                        </p>
                        <div className="mt-6 grid gap-3">
                            <Link
                                href={browseVendors()}
                                className="group flex items-center justify-between rounded-xl border border-sky-500/15 bg-background/80 px-4 py-3 text-sm font-medium transition-all hover:border-sky-500/40 hover:bg-sky-500/5 hover:shadow-sm"
                            >
                                <span className="flex items-center gap-2">
                                    <Store className="size-4 text-sky-500" />
                                    Browse Campus Stalls
                                </span>
                                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-sky-500" />
                            </Link>
                            <Link
                                href={browseFood()}
                                className="group flex items-center justify-between rounded-xl border border-cyan-500/15 bg-background/80 px-4 py-3 text-sm font-medium transition-all hover:border-cyan-500/40 hover:bg-cyan-500/5 hover:shadow-sm"
                            >
                                <span className="flex items-center gap-2">
                                    <Search className="size-4 text-cyan-500" />
                                    Search Available Dishes
                                </span>
                                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-cyan-500" />
                            </Link>
                            <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
                                <MessageSquareText className="size-4 text-indigo-500 shrink-0" />
                                <span>
                                    Student reviews, food ratings & stall owner replies
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                        Made for Campus Life
                    </p>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
                        Spend less time in line. More time enjoying your meal.
                    </h2>
                </div>
                <div className="grid gap-6 md:grid-cols-3">
                    {features.map((feature) => {
                        const Icon = feature.icon;

                        return (
                            <article
                                key={feature.title}
                                className="group rounded-2xl border border-sky-500/20 bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-sky-500/40 hover:shadow-md"
                            >
                                <div className={`flex size-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color}`}>
                                    <Icon className="size-6" />
                                </div>
                                <h3 className="mt-4 font-bold text-foreground">
                                    {feature.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                    {feature.description}
                                </p>
                            </article>
                        );
                    })}
                </div>
            </section>
        </SiteLayout>
    );
}
