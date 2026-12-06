import { usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    const { name } = usePage().props;

    return (
        <div className="flex items-center gap-2.5">
            <div className="flex aspect-square size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-600 via-cyan-500 to-indigo-600 p-2 text-white shadow-md shadow-sky-500/20 ring-1 ring-sky-400/30">
                <AppLogoIcon className="size-5 stroke-[2.2]" />
            </div>
            <div className="ml-0.5 grid flex-1 text-left text-sm">
                <span className="truncate font-bold tracking-tight text-foreground">
                    {name || 'Food to Go'}
                </span>
                <span className="truncate text-[10px] font-medium text-sky-500 dark:text-sky-400">
                    Campus Food Finder
                </span>
            </div>
        </div>
    );
}
