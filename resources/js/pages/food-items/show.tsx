import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Pencil, Utensils } from 'lucide-react';

import { edit, index } from '@/actions/App/Http/Controllers/FoodItemController';
import { Button } from '@/components/ui/button';

type FoodItem = {
    id: number;
    name: string;
    category: string | null;
    price: string | number;
    description: string | null;
    image: string | null;
    is_available: boolean;
    vendor: { name: string };
    reviews: { id: number; rating: number; comment: string | null; user: { name: string } | null }[];
};

export default function ShowFoodItem({ foodItem }: { foodItem: FoodItem }) {
    return <><Head title={foodItem.name} /><div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><div className="mb-2 flex items-center gap-2 text-muted-foreground"><Utensils className="size-5 text-primary" />{foodItem.vendor.name}</div><h1 className="text-2xl font-semibold tracking-tight">{foodItem.name}</h1><p className="mt-1 text-sm text-muted-foreground">{foodItem.category || 'Uncategorized'} · ₱{Number(foodItem.price).toFixed(2)}</p></div><div className="flex gap-2"><Button asChild variant="outline"><Link href={index.url()}><ArrowLeft />Back to Food Items</Link></Button><Button asChild><Link href={edit.url(foodItem)}><Pencil />Edit Item</Link></Button></div></div><div className="grid gap-6 lg:grid-cols-3"><section className="rounded-xl border bg-card p-5 lg:col-span-2"><h2 className="font-semibold">Description</h2><p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{foodItem.description || 'No description provided.'}</p><h2 className="mt-6 font-semibold">Reviews</h2><div className="mt-3 divide-y">{foodItem.reviews.length ? foodItem.reviews.map((review) => <div key={review.id} className="py-3 text-sm"><p className="font-medium">{review.user?.name || 'Guest'} · {review.rating}/5</p><p className="mt-1 text-muted-foreground">{review.comment || 'No comment.'}</p></div>) : <p className="py-3 text-sm text-muted-foreground">No reviews yet.</p>}</div></section><aside className="rounded-xl border bg-card p-5"><h2 className="font-semibold">Availability</h2><p className="mt-2 text-sm font-medium">{foodItem.is_available ? 'Available for ordering' : 'Unavailable'}</p></aside></div></div></>;
}
