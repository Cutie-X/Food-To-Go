import { useForm } from '@inertiajs/react';
import { MessageSquareReply, Star } from 'lucide-react';

import { respond } from '@/actions/App/Http/Controllers/ReviewController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';

export type ReviewCardData = {
    id: number;
    rating: number;
    comment: string | null;
    response: string | null;
    user: { name: string } | null;
};

export default function ReviewCard({
    review,
    canRespond = false,
    showReview = true,
}: {
    review: ReviewCardData;
    canRespond?: boolean;
    showReview?: boolean;
}) {
    const { data, setData, put, processing, errors } = useForm({
        response: review.response ?? '',
    });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        put(respond.url(review.id), { preserveScroll: true });
    }

    return (
        <article className="grid gap-3 py-4">
            {showReview && (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <p className="font-medium">
                                {review.user?.name ?? 'Campus customer'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Customer review
                            </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-sm font-medium text-amber-700 dark:text-amber-300">
                            <Star className="size-4 fill-current" />
                            {review.rating}/5
                        </span>
                    </div>

                    <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                        {review.comment || 'No written comment.'}
                    </p>
                </>
            )}

            {review.response && (
                <div className="rounded-lg border bg-muted/40 p-3">
                    <p className="mb-1 flex items-center gap-2 text-sm font-medium">
                        <MessageSquareReply className="size-4 text-primary" />
                        Vendor response
                    </p>
                    <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                        {review.response}
                    </p>
                </div>
            )}

            {canRespond && (
                <form onSubmit={submit} className="grid gap-2">
                    <textarea
                        value={data.response}
                        onChange={(event) =>
                            setData('response', event.target.value)
                        }
                        maxLength={2000}
                        rows={2}
                        placeholder="Write a helpful response to this review."
                        aria-label="Vendor response"
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                    />
                    <InputError message={errors.response} />
                    <div>
                        <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            disabled={processing || !data.response.trim()}
                        >
                            <MessageSquareReply />
                            {processing ? 'Posting...' : 'Post response'}
                        </Button>
                    </div>
                </form>
            )}
        </article>
    );
}
