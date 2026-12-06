import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type PaginationLinkData = {
    url: string | null;
    label: string;
    active: boolean;
};

function getLabel(label: string): string {
    return label
        .replace(/<[^>]*>/g, '')
        .replace(/&laquo;/g, '‹')
        .replace(/&raquo;/g, '›')
        .replace(/&amp;/g, '&')
        .trim();
}

export default function Pagination({ links }: { links: PaginationLinkData[] }) {
    if (links.length < 2) {
        return null;
    }

    return (
        <nav
            aria-label="Pagination"
            className="flex flex-wrap items-center justify-center gap-2"
        >
            {links.map((link, index) => {
                const label = getLabel(link.label);
                const isPrevious = index === 0;
                const isNext = index === links.length - 1;

                return link.url ? (
                    <Link
                        key={`${link.label}-${index}`}
                        href={link.url}
                        preserveScroll
                        aria-current={link.active ? 'page' : undefined}
                        aria-label={
                            isPrevious
                                ? 'Previous page'
                                : isNext
                                  ? 'Next page'
                                  : `Page ${label}`
                        }
                        className={`inline-flex size-9 items-center justify-center rounded-md border text-sm transition-colors ${
                            link.active
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-input bg-background hover:bg-accent'
                        }`}
                    >
                        {isPrevious ? (
                            <ChevronLeft className="size-4" />
                        ) : isNext ? (
                            <ChevronRight className="size-4" />
                        ) : (
                            label
                        )}
                    </Link>
                ) : (
                    <span
                        key={`${link.label}-${index}`}
                        aria-hidden="true"
                        className="inline-flex size-9 items-center justify-center rounded-md border border-input text-sm text-muted-foreground opacity-50"
                    >
                        {isPrevious ? (
                            <ChevronLeft className="size-4" />
                        ) : isNext ? (
                            <ChevronRight className="size-4" />
                        ) : (
                            label
                        )}
                    </span>
                );
            })}
        </nav>
    );
}
