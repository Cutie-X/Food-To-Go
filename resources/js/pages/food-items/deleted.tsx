import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, RotateCcw, Trash2 } from 'lucide-react';

import {
    forceDelete,
    index,
    restore,
} from '@/actions/App/Http/Controllers/FoodItemController';
import { Button } from '@/components/ui/button';

type FoodItem = { id: number; name: string; category: string | null; vendor: { name: string } | null; deleted_at: string };
type Page = { foodItems: { data: FoodItem[] } };

export default function DeletedFoodItems({ foodItems }: Page) {
    function restoreItem(foodItem: FoodItem): void {
 router.patch(restore.url(foodItem)); 
}
    function permanentlyDeleteItem(foodItem: FoodItem): void {
 if (window.confirm(`Permanently delete ${foodItem.name}?`)) {
router.delete(forceDelete.url(foodItem));
} 
}

    return <><Head title="Deleted Food Items" /><div className="flex min-h-full flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8"><div className="flex items-center justify-between"><div><h1 className="text-2xl font-semibold tracking-tight">Deleted Food Items</h1><p className="mt-1 text-sm text-muted-foreground">Restore items or delete them permanently.</p></div><Button asChild variant="outline"><Link href={index.url()}><ArrowLeft />Back to Food Items</Link></Button></div><div className="overflow-hidden rounded-xl border bg-card"><table className="w-full text-left text-sm"><thead className="border-b bg-muted/40 text-muted-foreground"><tr><th className="p-4 font-medium">Item</th><th className="p-4 font-medium">Vendor</th><th className="p-4 font-medium text-right">Actions</th></tr></thead><tbody>{foodItems.data.length ? foodItems.data.map((item) => <tr key={item.id} className="border-b last:border-0"><td className="p-4"><p className="font-medium">{item.name}</p><p className="text-xs text-muted-foreground">{item.category || 'Uncategorized'}</p></td><td className="p-4 text-muted-foreground">{item.vendor?.name || 'Unknown'}</td><td className="p-4"><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => restoreItem(item)}><RotateCcw />Restore</Button><Button size="sm" variant="destructive" onClick={() => permanentlyDeleteItem(item)}><Trash2 />Delete</Button></div></td></tr>) : <tr><td colSpan={3} className="p-8 text-center text-muted-foreground">No deleted food items.</td></tr>}</tbody></table></div></div></>;
}
