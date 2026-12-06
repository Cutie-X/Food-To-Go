<?php

namespace App\Http\Controllers;

use App\Models\FoodItem;
use App\Models\Review;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $filters = $request->validate([
            'vendor_id' => ['nullable', 'integer', 'exists:vendors,id'],
        ]);
        $query = Review::query()->with([
            'user:id,name',
            'vendor:id,name,user_id',
            'foodItem:id,name,vendor_id',
        ]);

        if (! $user->hasRole('Super Admin')) {
            if ($user->can('vendors.manage_assigned_vendor')) {
                $vendor = $user->vendor;

                if ($vendor) {
                    $query->whereBelongsTo($vendor);
                } else {
                    $query->whereRaw('1 = 0');
                }
            } else {
                $query->whereBelongsTo($user);
            }
        }

        if (isset($filters['vendor_id'])) {
            $query->where('vendor_id', $filters['vendor_id']);
        }

        $reviews = $query
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Review $review): array => [
                'id' => $review->id,
                'rating' => $review->rating,
                'comment' => $review->comment,
                'response' => $review->response,
                'created_at' => $review->created_at,
                'user' => $review->user
                    ? ['id' => $review->user->id, 'name' => $review->user->name]
                    : null,
                'vendor' => $review->vendor
                    ? ['id' => $review->vendor->id, 'name' => $review->vendor->name]
                    : null,
                'food_item' => $review->foodItem
                    ? ['id' => $review->foodItem->id, 'name' => $review->foodItem->name]
                    : null,
                'can_edit' => $user->id === $review->user_id
                    || $user->can('reviews.moderate'),
                'can_respond' => $this->canRespondToReview($user, $review),
            ]);

        return Inertia::render('reviews/index', [
            'reviews' => $reviews,
            'canModerate' => $user->can('reviews.moderate'),
            'vendors' => $user->can('reviews.moderate')
                ? Vendor::query()->orderBy('name')->get(['id', 'name'])
                : [],
            'filters' => [
                'vendor_id' => isset($filters['vendor_id'])
                    ? (int) $filters['vendor_id']
                    : null,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'vendor_id' => ['nullable', 'required_without:food_item_id', 'integer', 'exists:vendors,id'],
            'food_item_id' => ['nullable', 'required_without:vendor_id', 'integer', 'exists:food_items,id'],
            'rating' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:2000'],
        ]);

        $vendorId = $validated['vendor_id'] ?? null;

        if (isset($validated['food_item_id'])) {
            $foodItem = FoodItem::query()
                ->where('is_available', true)
                ->whereHas('vendor', fn (Builder $query) => $query->where('is_active', true))
                ->findOrFail($validated['food_item_id']);

            if ($vendorId !== null && (int) $vendorId !== $foodItem->vendor_id) {
                throw ValidationException::withMessages([
                    'vendor_id' => 'The selected food item does not belong to this vendor.',
                ]);
            }

            $vendorId = $foodItem->vendor_id;
        } else {
            Vendor::query()
                ->where('is_active', true)
                ->findOrFail($vendorId);
        }

        Review::create([
            'user_id' => $request->user()->id,
            'vendor_id' => $vendorId,
            'food_item_id' => $validated['food_item_id'] ?? null,
            'rating' => $validated['rating'],
            'comment' => $validated['comment'] ?? null,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Your review has been submitted.',
        ]);

        return back();
    }

    public function update(Request $request, Review $review): RedirectResponse
    {
        $this->authorizeReviewEdit($request->user(), $review);

        $review->update($request->validate([
            'rating' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:2000'],
        ]));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Your review has been updated.',
        ]);

        return back();
    }

    public function destroy(Request $request, Review $review): RedirectResponse
    {
        $this->authorizeReviewEdit($request->user(), $review);
        $review->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Your review has been deleted.',
        ]);

        return back();
    }

    public function respond(Request $request, Review $review): RedirectResponse
    {
        abort_unless(
            $this->canRespondToReview($request->user(), $review),
            403,
        );

        $review->update([
            'response' => $request->validate([
                'response' => ['required', 'string', 'max:2000'],
            ])['response'],
            'responded_at' => now(),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Your response has been posted.',
        ]);

        return back();
    }

    private function authorizeReviewEdit(User $user, Review $review): void
    {
        abort_unless(
            $user->id === $review->user_id
                || $user->can('reviews.moderate'),
            403,
        );
    }

    private function canRespondToReview(User $user, Review $review): bool
    {
        if (! $user->can('reviews.respond')) {
            return false;
        }

        if ($user->hasRole('Super Admin')) {
            return true;
        }

        $vendor = $user->vendor;

        return $user->can('vendors.manage_assigned_vendor')
            && $vendor !== null
            && $review->vendor_id === $vendor->id;
    }
}
