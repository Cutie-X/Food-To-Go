<?php

namespace App\Http\Controllers;

use App\Models\FoodItem;
use App\Models\Review;
use App\Models\User;
use App\Models\UserActivity;
use App\Models\Vendor;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportsController extends Controller
{
    public function index(Request $request): Response
    {
        $vendor = $this->reportVendor($request->user());
        $canViewActivities = $vendor === null && $request->user()->can('activity.view');

        return Inertia::render('reports/index', [
            'scope' => $vendor ? 'vendor' : 'system',
            'summary' => $this->summary($vendor),
            'topVendors' => $this->topVendors($vendor),
            'menuListings' => $this->menuListings($vendor),
            'activities' => $canViewActivities ? $this->activities() : [],
            'canViewActivities' => $canViewActivities,
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $vendor = $this->reportVendor($request->user());
        $summary = $this->summary($vendor);
        $topVendors = $this->topVendors($vendor);
        $menuListings = $this->menuListings($vendor);
        $activities = $vendor === null && $request->user()->can('activity.export')
            ? $this->activities()
            : [];
        $reportTitle = $vendor ? 'Food to Go Vendor Report' : 'Food to Go System Report';
        $vendorSectionTitle = $vendor ? 'Vendor performance' : 'Top rated active vendors';

        return response()->streamDownload(function () use ($summary, $topVendors, $menuListings, $activities, $reportTitle, $vendorSectionTitle): void {
            $output = fopen('php://output', 'w');
            fputcsv($output, [$reportTitle]);
            fputcsv($output, ['Generated at', now()->toDateTimeString()]);
            fputcsv($output, []);
            fputcsv($output, ['Metric', 'Value']);

            foreach ($summary as $metric => $value) {
                fputcsv($output, [ucwords(str_replace('_', ' ', $metric)), $value]);
            }

            fputcsv($output, []);
            fputcsv($output, [$vendorSectionTitle]);
            fputcsv($output, ['Vendor', 'Average rating', 'Reviews']);

            foreach ($topVendors as $vendor) {
                fputcsv($output, [
                    $vendor['name'],
                    number_format((float) $vendor['average_rating'], 2),
                    $vendor['reviews_count'],
                ]);
            }

            fputcsv($output, []);
            fputcsv($output, ['Menu listings']);
            fputcsv($output, ['Food item', 'Vendor', 'Category', 'Price', 'Availability']);

            foreach ($menuListings as $menuItem) {
                fputcsv($output, [
                    $menuItem['name'],
                    $menuItem['vendor_name'],
                    $menuItem['category'] ?? '',
                    $menuItem['price'],
                    $menuItem['is_available'] ? 'Available' : 'Unavailable',
                ]);
            }

            if ($activities !== []) {
                fputcsv($output, []);
                fputcsv($output, ['Recent user activities']);
                fputcsv($output, ['User', 'Route', 'Method', 'Subject', 'Subject ID', 'Status', 'Occurred at']);

                foreach ($activities as $activity) {
                    fputcsv($output, [
                        $activity['user_name'] ?? 'Deleted account',
                        $activity['route_name'],
                        $activity['method'],
                        $activity['subject_type'] ?? '',
                        $activity['subject_id'] ?? '',
                        $activity['status_code'],
                        $activity['created_at'],
                    ]);
                }
            }

            fclose($output);
        }, 'food-to-go-'.($vendor ? 'vendor' : 'system').'-report-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * @return array<string, int|float|string>
     */
    private function summary(?Vendor $vendor): array
    {
        if ($vendor) {
            return [
                'menu_items' => $vendor->foodItems()->count(),
                'available_menu_items' => $vendor->foodItems()->where('is_available', true)->count(),
                'reviews' => $vendor->reviews()->count(),
                'average_rating' => round((float) $vendor->reviews()->avg('rating'), 2),
            ];
        }

        return [
            'registered_users' => User::query()->count(),
            'active_vendors' => Vendor::query()->where('is_active', true)->count(),
            'inactive_vendors' => Vendor::query()->where('is_active', false)->count(),
            'menu_items' => FoodItem::query()->count(),
            'available_menu_items' => FoodItem::query()->where('is_available', true)->count(),
            'reviews' => Review::query()->count(),
            'average_rating' => round((float) Review::query()->avg('rating'), 2),
        ];
    }

    /**
     * @return array<int, array{id: int, name: string, average_rating: float, reviews_count: int}>
     */
    private function topVendors(?Vendor $vendor): array
    {
        return Vendor::query()
            ->when(
                $vendor,
                fn ($query) => $query->whereKey($vendor->id),
                fn ($query) => $query->where('is_active', true),
            )
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->orderByDesc('reviews_avg_rating')
            ->orderByDesc('reviews_count')
            ->limit(5)
            ->get(['id', 'name'])
            ->map(fn (Vendor $vendor): array => [
                'id' => $vendor->id,
                'name' => $vendor->name,
                'average_rating' => (float) $vendor->reviews_avg_rating,
                'reviews_count' => $vendor->reviews_count,
            ])
            ->all();
    }

    /**
     * @return array<int, array{id: int, name: string, vendor_name: string, category: string|null, price: string, is_available: bool}>
     */
    private function menuListings(?Vendor $vendor): array
    {
        return FoodItem::query()
            ->with('vendor:id,name')
            ->when($vendor, fn ($query) => $query->where('vendor_id', $vendor->id))
            ->latest()
            ->limit(50)
            ->get()
            ->map(fn (FoodItem $foodItem): array => [
                'id' => $foodItem->id,
                'name' => $foodItem->name,
                'vendor_name' => $foodItem->vendor?->name ?? 'Deleted vendor',
                'category' => $foodItem->category,
                'price' => (string) $foodItem->price,
                'is_available' => $foodItem->is_available,
            ])
            ->all();
    }

    /**
     * @return array<int, array{id: int, user_name: string|null, route_name: string, method: string, subject_type: string|null, subject_id: string|null, status_code: int, created_at: string}>
     */
    private function activities(): array
    {
        return UserActivity::query()
            ->with('user:id,name')
            ->latest()
            ->limit(50)
            ->get()
            ->map(fn (UserActivity $activity): array => [
                'id' => $activity->id,
                'user_name' => $activity->user?->name,
                'route_name' => $activity->route_name,
                'method' => $activity->method,
                'subject_type' => $activity->subject_type,
                'subject_id' => $activity->subject_id,
                'status_code' => $activity->status_code,
                'created_at' => $activity->created_at->toDateTimeString(),
            ])
            ->all();
    }

    private function reportVendor(User $user): ?Vendor
    {
        if ($user->can('reports.view')) {
            return null;
        }

        $vendor = $user->vendor;

        abort_unless(
            $user->can('reports.view_vendor_reports') && $vendor !== null,
            403,
        );

        return $vendor;
    }
}
