import { useForm } from '@inertiajs/react';
import { MessageSquareText, Send } from 'lucide-react';

import { store } from '@/actions/App/Http/Controllers/ReviewController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

type ReviewTarget = {
    vendor_id?: number;
    food_item_id?: number;
};

export default function CreateReviewForm({ target }: { target: ReviewTarget }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        ...target,
        rating: '5',
        comment: '',
    });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post(store.url(), {
            preserveScroll: true,
            onSuccess: () => reset('comment'),
        });
    }

    return (
        <form onSubmit={submit} className="grid gap-4">
            <h3 className="flex items-center gap-2 font-semibold">
                <MessageSquareText className="size-4 text-primary" />
                Leave a review
            </h3>
            <div className="grid gap-2">
                <Label htmlFor="review-rating">Rating</Label>
                <select
                    id="review-rating"
                    value={data.rating}
                    onChange={(event) => setData('rating', event.target.value)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                    {[5, 4, 3, 2, 1].map((rating) => (
                        <option key={rating} value={String(rating)}>
                            {rating} {rating === 1 ? 'star' : 'stars'}
                        </option>
                    ))}
                </select>
                <InputError message={errors.rating} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="review-comment">Your feedback</Label>
                <textarea
                    id="review-comment"
                    value={data.comment}
                    onChange={(event) => setData('comment', event.target.value)}
                    maxLength={2000}
                    rows={3}
                    placeholder="Share what you liked or what could be better."
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                />
                <InputError message={errors.comment} />
            </div>

            <div>
                <Button type="submit" disabled={processing}>
                    <Send />
                    {processing ? 'Submitting...' : 'Submit review'}
                </Button>
            </div>
        </form>
    );
}
