<?php

namespace App\Http\Controllers;

use App\Models\FoodItem;
use App\Models\Review;
use App\Models\User;
use App\Models\UserActivity;
use App\Models\Vendor;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the role-aware, analytics-driven Food to Go dashboard.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $permissions = $user->getAllPermissions()->pluck('name')->values()->all();
        $roles = $user->getRoleNames()->values()->all();
        $primaryRole = $roles[0] ?? 'User';

        $isSuperAdmin = $user->hasRole('Super Admin');
        $isVendorAdmin = ! $isSuperAdmin && $user->can('vendors.manage_assigned_vendor');
        $assignedVendor = $isVendorAdmin ? $user->vendor : null;

        // Base Analytics Data
        $analytics = [
            'metrics' => $this->calculateMetrics($user, $isSuperAdmin, $assignedVendor),
            'category_distribution' => $this->getCategoryDistribution($user, $isSuperAdmin, $assignedVendor),
            'rating_breakdown' => $this->getRatingBreakdown($user, $isSuperAdmin, $assignedVendor),
            'top_vendors' => $this->getTopVendors(),
            'recent_reviews' => $this->getRecentReviews($user, $isSuperAdmin, $assignedVendor),
            'featured_dishes' => $this->getFeaturedDishes(),
            'recent_activities' => $user->can('activity.view') ? $this->getRecentActivities() : [],
            'assigned_vendor' => $assignedVendor ? [
                'id' => $assignedVendor->id,
                'name' => $assignedVendor->name,
                'location' => $assignedVendor->location,
                'is_active' => (bool) $assignedVendor->is_active,
                'description' => $assignedVendor->description,
            ] : null,
        ];

        return Inertia::render('dashboard', [
            'analytics' => $analytics,
            'primaryRole' => $primaryRole,
            'userPermissions' => $permissions,
        ]);
    }

    /**
     * Calculate role-tailored high-level metrics.
     *
     * @return array<string, mixed>
     */
    private function calculateMetrics(User $user, bool $isSuperAdmin, ?Vendor $assignedVendor): array
    {
        if ($assignedVendor) {
            $menuQuery = FoodItem::query()->where('vendor_id', $assignedVendor->id);
            $reviewsQuery = Review::query()->where('vendor_id', $assignedVendor->id);

            $totalMenu = (clone $menuQuery)->count();
            $availableMenu = (clone $menuQuery)->where('is_available', true)->count();
            $unavailableMenu = $totalMenu - $availableMenu;
            $totalReviews = (clone $reviewsQuery)->count();
            $avgRating = (clone $reviewsQuery)->avg('rating') ?: 0;
            $pendingResponses = (clone $reviewsQuery)->whereNull('response')->count();

            return [
                'scope' => 'vendor',
                'total_menu_items' => $totalMenu,
                'available_menu_items' => $availableMenu,
                'unavailable_menu_items' => $unavailableMenu,
                'total_reviews' => $totalReviews,
                'average_rating' => round((float) $avgRating, 1),
                'pending_responses' => $pendingResponses,
                'vendor_name' => $assignedVendor->name,
                'is_active' => (bool) $assignedVendor->is_active,
            ];
        }

        if ($isSuperAdmin || $user->can('reports.view')) {
            $totalVendors = Vendor::count();
            $activeVendors = Vendor::where('is_active', true)->count();
            $totalFood = FoodItem::count();
            $availableFood = FoodItem::where('is_available', true)->count();
            $totalUsers = User::count();
            $totalReviews = Review::count();
            $avgRating = Review::avg('rating') ?: 0;

            return [
                'scope' => 'system',
                'total_users' => $totalUsers,
                'total_vendors' => $totalVendors,
                'active_vendors' => $activeVendors,
                'inactive_vendors' => $totalVendors - $activeVendors,
                'total_food_items' => $totalFood,
                'available_food_items' => $availableFood,
                'total_reviews' => $totalReviews,
                'average_rating' => round((float) $avgRating, 1),
            ];
        }

        // Customer / General Member Metrics
        $openVendors = Vendor::where('is_active', true)->count();
        $availableDishes = FoodItem::where('is_available', true)
            ->whereHas('vendor', fn (Builder $q) => $q->where('is_active', true))
            ->count();
        $myReviewsCount = Review::where('user_id', $user->id)->count();
        $myAvgRating = Review::where('user_id', $user->id)->avg('rating') ?: 0;

        return [
            'scope' => 'customer',
            'open_vendors' => $openVendors,
            'available_dishes' => $availableDishes,
            'my_reviews_count' => $myReviewsCount,
            'my_average_rating' => round((float) $myAvgRating, 1),
        ];
    }

    /**
     * Get menu distribution by category.
     *
     * @return array<int, array<string, mixed>>
     */
    private function getCategoryDistribution(User $user, bool $isSuperAdmin, ?Vendor $assignedVendor): array
    {
        $query = FoodItem::query();

        if ($assignedVendor) {
            $query->where('vendor_id', $assignedVendor->id);
        } else {
            $query->whereHas('vendor', fn (Builder $q) => $q->where('is_active', true));
        }

        $totalItems = (clone $query)->count();
        if ($totalItems === 0) {
            return [];
        }

        $categories = (clone $query)
            ->select('category', DB::raw('count(*) as count'))
            ->groupBy('category')
            ->orderByDesc('count')
            ->limit(6)
            ->get();

        return $categories->map(function ($item) use ($totalItems) {
            $name = $item->category ?: 'Uncategorized';
            $count = (int) $item->count;
            $percentage = round(($count / $totalItems) * 100);

            return [
                'name' => $name,
                'count' => $count,
                'percentage' => $percentage,
            ];
        })->values()->all();
    }

    /**
     * Get review ratings breakdown (1 to 5 stars).
     *
     * @return array<int, array<string, mixed>>
     */
    private function getRatingBreakdown(User $user, bool $isSuperAdmin, ?Vendor $assignedVendor): array
    {
        $query = Review::query();

        if ($assignedVendor) {
            $query->where('vendor_id', $assignedVendor->id);
        }

        $totalReviews = (clone $query)->count();

        $ratingsCount = (clone $query)
            ->select('rating', DB::raw('count(*) as count'))
            ->groupBy('rating')
            ->pluck('count', 'rating')
            ->all();

        $breakdown = [];
        for ($star = 5; $star >= 1; $star--) {
            $count = (int) ($ratingsCount[$star] ?? 0);
            $percentage = $totalReviews > 0 ? round(($count / $totalReviews) * 100) : 0;
            $breakdown[] = [
                'star' => $star,
                'count' => $count,
                'percentage' => $percentage,
            ];
        }

        return $breakdown;
    }

    /**
     * Top rated active food stalls.
     *
     * @return array<int, array<string, mixed>>
     */
    private function getTopVendors(): array
    {
        return Vendor::query()
            ->where('is_active', true)
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->withCount([
                'foodItems as available_items_count' => fn (Builder $q) => $q->where('is_available', true),
            ])
            ->orderByDesc('reviews_avg_rating')
            ->orderByDesc('reviews_count')
            ->limit(5)
            ->get()
            ->map(fn (Vendor $v) => [
                'id' => $v->id,
                'name' => $v->name,
                'location' => $v->location,
                'rating' => round((float) ($v->reviews_avg_rating ?? 0), 1),
                'reviews_count' => (int) $v->reviews_count,
                'available_items_count' => (int) $v->available_items_count,
            ])
            ->values()
            ->all();
    }

    /**
     * Recent reviews for fast context and reply actions.
     *
     * @return array<int, array<string, mixed>>
     */
    private function getRecentReviews(User $user, bool $isSuperAdmin, ?Vendor $assignedVendor): array
    {
        $query = Review::query()->with([
            'user:id,name',
            'vendor:id,name',
            'foodItem:id,name',
        ]);

        if ($assignedVendor) {
            $query->where('vendor_id', $assignedVendor->id);
        } elseif (! $isSuperAdmin && ! $user->can('reviews.moderate')) {
            $query->where('user_id', $user->id);
        }

        return $query->latest()
            ->limit(5)
            ->get()
            ->map(fn (Review $r) => [
                'id' => $r->id,
                'rating' => $r->rating,
                'comment' => $r->comment,
                'response' => $r->response,
                'created_at' => $r->created_at ? $r->created_at->diffForHumans() : '',
                'user_name' => $r->user?->name ?? 'Anonymous Customer',
                'vendor_name' => $r->vendor?->name ?? 'Campus Vendor',
                'food_name' => $r->foodItem?->name,
            ])
            ->values()
            ->all();
    }

    /**
     * Featured food items currently available.
     *
     * @return array<int, array<string, mixed>>
     */
    private function getFeaturedDishes(): array
    {
        return FoodItem::query()
            ->where('is_available', true)
            ->whereHas('vendor', fn (Builder $q) => $q->where('is_active', true))
            ->with(['vendor:id,name,location'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->inRandomOrder()
            ->limit(6)
            ->get()
            ->map(fn (FoodItem $item) => [
                'id' => $item->id,
                'name' => $item->name,
                'category' => $item->category,
                'price' => number_format((float) $item->price, 2),
                'vendor_name' => $item->vendor?->name ?? 'Campus Stall',
                'vendor_location' => $item->vendor?->location ?? 'Campus',
                'rating' => round((float) ($item->reviews_avg_rating ?? 0), 1),
                'reviews_count' => (int) $item->reviews_count,
            ])
            ->values()
            ->all();
    }

    /**
     * Get recent user activities for audit trail.
     *
     * @return array<int, array<string, mixed>>
     */
    private function getRecentActivities(): array
    {
        return UserActivity::query()
            ->with('user:id,name')
            ->latest()
            ->limit(6)
            ->get()
            ->map(fn (UserActivity $a) => [
                'id' => $a->id,
                'user_name' => $a->user?->name ?? 'System',
                'route_name' => $a->route_name,
                'method' => $a->method,
                'status_code' => $a->status_code,
                'time' => $a->created_at ? $a->created_at->diffForHumans() : '',
            ])
            ->values()
            ->all();
    }
}
