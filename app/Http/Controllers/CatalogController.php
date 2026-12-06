<?php

namespace App\Http\Controllers;

use App\Models\FoodItem;
use App\Models\Review;
use App\Models\Vendor;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function vendors(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
        ]);
        $search = trim($validated['search'] ?? '');

        $vendors = Vendor::query()
            ->where('is_active', true)
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->withCount([
                'foodItems as available_food_items_count' => fn (Builder $query) => $query
                    ->where('is_available', true),
            ])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%");
                });
            })
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Vendor $vendor): array => [
                'id' => $vendor->id,
                'name' => $vendor->name,
                'location' => $vendor->location,
                'description' => $vendor->description,
                'image_url' => $this->imageUrl($vendor->image, 'images/vendor-placeholder.svg'),
                'reviews_avg_rating' => $vendor->reviews_avg_rating,
                'reviews_count' => $vendor->reviews_count,
                'available_food_items_count' => $vendor->available_food_items_count,
            ]);

        return Inertia::render('catalog/vendors', [
            'vendors' => $vendors,
            'filters' => ['search' => $search],
        ]);
    }

    public function vendor(Vendor $vendor): Response
    {
        abort_unless($vendor->is_active, 404);

        $user = request()->user();

        $vendor->load([
            'foodItems' => fn (HasMany $query) => $query
                ->where('is_available', true)
                ->orderBy('name'),
            'reviews' => fn (HasMany $query) => $query
                ->with('user')
                ->latest()
                ->limit(10),
        ]);
        $vendor->loadAvg('reviews', 'rating')
            ->loadCount('reviews');

        return Inertia::render('catalog/vendor', [
            'vendor' => [
                'id' => $vendor->id,
                'name' => $vendor->name,
                'location' => $vendor->location,
                'description' => $vendor->description,
                'image_url' => $this->imageUrl($vendor->image, 'images/vendor-placeholder.svg'),
                'reviews_avg_rating' => $vendor->reviews_avg_rating,
                'reviews_count' => $vendor->reviews_count,
                'food_items' => $vendor->foodItems->map(fn (FoodItem $foodItem): array => [
                    'id' => $foodItem->id,
                    'name' => $foodItem->name,
                    'category' => $foodItem->category,
                    'price' => $foodItem->price,
                    'description' => $foodItem->description,
                    'image_url' => $this->imageUrl($foodItem->image, 'images/food-placeholder.svg'),
                ]),
                'reviews' => $vendor->reviews->map(fn (Review $review): array => [
                    'id' => $review->id,
                    'rating' => $review->rating,
                    'comment' => $review->comment,
                    'response' => $review->response,
                    'user' => $review->user
                        ? ['name' => $review->user->name]
                        : null,
                ]),
            ],
            'canReview' => request()->user()?->can('reviews.create') ?? false,
            'canRespond' => $this->canRespondToVendor($vendor),
            'canManageFood' => $user?->can('food.create')
                && (
                    $user->hasRole('Super Admin')
                    || ! $user->can('vendors.manage_assigned_vendor')
                    || (int) $vendor->user_id === (int) $user->id
                ),
        ]);
    }

    public function food(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:255'],
            'vendor_id' => ['nullable', 'integer', 'exists:vendors,id'],
            'min_price' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'max_price' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
        ]);

        if (
            isset($validated['min_price'], $validated['max_price'])
            && (float) $validated['min_price'] > (float) $validated['max_price']
        ) {
            return back()
                ->withErrors(['min_price' => 'The minimum price cannot exceed the maximum price.'])
                ->withInput();
        }

        $search = trim($validated['search'] ?? '');
        $category = trim($validated['category'] ?? '');
        $vendorId = $validated['vendor_id'] ?? null;

        $foodItems = FoodItem::query()
            ->where('is_available', true)
            ->whereHas('vendor', fn (Builder $query) => $query->where('is_active', true))
            ->with('vendor:id,name')
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('category', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
                        ->orWhereHas('vendor', fn (Builder $vendorQuery) => $vendorQuery
                            ->where('name', 'like', "%{$search}%"));
                });
            })
            ->when($category !== '', fn (Builder $query) => $query->where('category', $category))
            ->when($vendorId, fn (Builder $query) => $query->where('vendor_id', $vendorId))
            ->when(isset($validated['min_price']), fn (Builder $query) => $query->where('price', '>=', $validated['min_price']))
            ->when(isset($validated['max_price']), fn (Builder $query) => $query->where('price', '<=', $validated['max_price']))
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (FoodItem $foodItem): array => [
                'id' => $foodItem->id,
                'name' => $foodItem->name,
                'category' => $foodItem->category,
                'price' => $foodItem->price,
                'description' => $foodItem->description,
                'image_url' => $this->imageUrl($foodItem->image, 'images/food-placeholder.svg'),
                'vendor' => [
                    'id' => $foodItem->vendor->id,
                    'name' => $foodItem->vendor->name,
                ],
                'reviews_avg_rating' => $foodItem->reviews_avg_rating,
                'reviews_count' => $foodItem->reviews_count,
            ]);

        return Inertia::render('catalog/food', [
            'foodItems' => $foodItems,
            'filters' => [
                'search' => $search,
                'category' => $category,
                'vendor_id' => $vendorId,
                'min_price' => $validated['min_price'] ?? '',
                'max_price' => $validated['max_price'] ?? '',
            ],
            'filterData' => [
                'categories' => FoodItem::query()
                    ->where('is_available', true)
                    ->whereNotNull('category')
                    ->where('category', '!=', '')
                    ->whereHas('vendor', fn (Builder $query) => $query->where('is_active', true))
                    ->distinct()
                    ->orderBy('category')
                    ->pluck('category'),
                'vendors' => Vendor::query()
                    ->where('is_active', true)
                    ->whereHas('foodItems', fn (Builder $query) => $query->where('is_available', true))
                    ->orderBy('name')
                    ->get(['id', 'name']),
            ],
        ]);
    }

    public function foodItem(FoodItem $foodItem): Response
    {
        abort_unless(
            $foodItem->is_available
                && $foodItem->vendor()->where('is_active', true)->exists(),
            404,
        );

        $foodItem->load([
            'vendor',
            'reviews' => fn (HasMany $query) => $query
                ->with('user')
                ->latest()
                ->limit(10),
        ]);
        $foodItem->loadAvg('reviews', 'rating')
            ->loadCount('reviews');

        return Inertia::render('catalog/food-show', [
            'foodItem' => [
                'id' => $foodItem->id,
                'name' => $foodItem->name,
                'category' => $foodItem->category,
                'price' => $foodItem->price,
                'description' => $foodItem->description,
                'image_url' => $this->imageUrl($foodItem->image, 'images/food-placeholder.svg'),
                'reviews_avg_rating' => $foodItem->reviews_avg_rating,
                'reviews_count' => $foodItem->reviews_count,
                'vendor' => [
                    'id' => $foodItem->vendor->id,
                    'name' => $foodItem->vendor->name,
                    'location' => $foodItem->vendor->location,
                ],
                'reviews' => $foodItem->reviews->map(fn (Review $review): array => [
                    'id' => $review->id,
                    'rating' => $review->rating,
                    'comment' => $review->comment,
                    'response' => $review->response,
                    'user' => $review->user
                        ? ['name' => $review->user->name]
                        : null,
                ]),
            ],
            'canReview' => request()->user()?->can('reviews.create') ?? false,
            'canRespond' => $this->canRespondToVendor($foodItem->vendor),
        ]);
    }

    private function canRespondToVendor(Vendor $vendor): bool
    {
        $user = request()->user();

        return $user !== null
            && $user->can('reviews.respond')
            && (
                $user->hasRole('Super Admin')
                || (
                    $user->can('vendors.manage_assigned_vendor')
                    && (int) $user->vendor?->id === $vendor->id
                )
            );
    }

    private function imageUrl(?string $imagePath, string $fallbackPath): string
    {
        if ($imagePath === null || $imagePath === '') {
            return asset($fallbackPath);
        }

        $imagePath = str_replace('\\', '/', ltrim($imagePath, '/'));

        if (in_array('..', explode('/', $imagePath), true)) {
            return asset($fallbackPath);
        }

        if (is_file(public_path('media/'.$imagePath))) {
            return asset('media/'.$imagePath);
        }

        if (Storage::disk('public')->exists($imagePath)) {
            return Storage::disk('public')->url($imagePath);
        }

        return asset($fallbackPath);
    }
}
