<?php

namespace App\Http\Controllers;

use App\Actions\ReplacePublicImage;
use App\Models\FoodItem;
use App\Models\Vendor;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Throwable;

class FoodItemController extends Controller
{
    /**
     * Get the vendor assigned to the authenticated user.
     *
     * A user without an assigned vendor is treated as a
     * system-level user and may access all vendors according
     * to their permissions.
     */
    private function getUserVendor(): ?Vendor
    {
        return request()->user()->vendor;
    }

    private function isAssignedVendorAdministrator(): bool
    {
        $user = request()->user();

        return ! $user->hasRole('Super Admin')
            && $user->can('vendors.manage_assigned_vendor');
    }

    /**
     * Apply ownership scope for vendor-assigned users.
     */
    private function scopeToUserVendor(Builder $query): Builder
    {
        $vendor = $this->getUserVendor();

        if ($this->isAssignedVendorAdministrator()) {
            if (! $vendor) {
                return $query->whereRaw('1 = 0');
            }

            $query->where('vendor_id', $vendor->id);
        }

        return $query;
    }

    private function scopeVendorsToUserVendor(Builder $query): Builder
    {
        if ($this->isAssignedVendorAdministrator()) {
            $vendor = $this->getUserVendor();

            if (! $vendor) {
                return $query->whereRaw('1 = 0');
            }

            $query->whereKey($vendor->id);
        }

        return $query;
    }

    /**
     * Ensure the authenticated user can manage the specified food item.
     */
    private function authorizeOwnership(FoodItem $foodItem): void
    {
        $vendor = $this->getUserVendor();

        if ($this->isAssignedVendorAdministrator()) {
            abort_unless(
                $vendor && $foodItem->vendor_id === $vendor->id,
                403,
                'You are not authorized to manage this food item.'
            );
        }
    }

    /**
     * Display a listing of food items.
     */
    public function index(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $category = trim((string) $request->input('category', ''));
        $vendorId = $request->input('vendor_id');
        $availability = $request->input('availability');

        $query = FoodItem::query()
            ->with('vendor:id,name')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('category', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->when($category !== '', function ($query) use ($category) {
                $query->where('category', $category);
            })
            ->when($vendorId !== null && $vendorId !== '', function ($query) use ($vendorId) {
                $query->where('vendor_id', $vendorId);
            })
            ->when($availability !== null && $availability !== '', function ($query) use ($availability) {
                $query->where(
                    'is_available',
                    $availability === 'available'
                );
            });

        /*
        |--------------------------------------------------------------------------
        | Ownership
        |--------------------------------------------------------------------------
        |
        | Users assigned to a vendor can only see that vendor's food items.
        | System-level users can see food items from all vendors.
        |
        */

        $this->scopeToUserVendor($query);

        $foodItems = $query
            ->latest()
            ->paginate(10)
            ->withQueryString();

        /*
        |--------------------------------------------------------------------------
        | Filter Data
        |--------------------------------------------------------------------------
        */

        $categoryQuery = FoodItem::query()
            ->whereNotNull('category')
            ->where('category', '!=', '');

        $vendorQuery = Vendor::query()
            ->where('is_active', true)
            ->orderBy('name');

        $userVendor = $this->getUserVendor();

        $this->scopeToUserVendor($categoryQuery);
        $this->scopeVendorsToUserVendor($vendorQuery);

        $categories = $categoryQuery
            ->distinct()
            ->orderBy('category')
            ->pluck('category')
            ->values();

        $vendors = $vendorQuery
            ->get(['id', 'name']);

        /*
        |--------------------------------------------------------------------------
        | Statistics
        |--------------------------------------------------------------------------
        */

        $statsQuery = FoodItem::query();

        $this->scopeToUserVendor($statsQuery);

        $stats = [
            'total' => (clone $statsQuery)->count(),
            'available' => (clone $statsQuery)
                ->where('is_available', true)
                ->count(),
            'unavailable' => (clone $statsQuery)
                ->where('is_available', false)
                ->count(),
        ];

        return Inertia::render('food-items/index', [
            'foodItems' => $foodItems,
            'filters' => [
                'search' => $search,
                'category' => $category,
                'vendor_id' => $vendorId,
                'availability' => $availability,
            ],
            'filterData' => [
                'categories' => $categories,
                'vendors' => $vendors,
            ],
            'stats' => $stats,
            'userVendor' => $userVendor,
        ]);
    }

    /**
     * Show the form for creating a new food item.
     */
    public function create(Request $request)
    {
        $userVendor = $this->getUserVendor();
        $validated = $request->validate([
            'vendor_id' => [
                'nullable',
                'integer',
                Rule::exists('vendors', 'id')->where('is_active', true),
            ],
        ]);

        $vendors = $this->scopeVendorsToUserVendor(Vendor::query())
            ->where('is_active', true)
            ->orderBy('name')
            ->get([
                'id',
                'name',
            ]);

        $selectedVendorId = isset($validated['vendor_id'])
            ? (int) $validated['vendor_id']
            : null;

        if (
            $selectedVendorId !== null
            && ! $vendors->contains('id', $selectedVendorId)
        ) {
            abort(403, 'You are not authorized to add food to this vendor.');
        }

        return Inertia::render('food-items/create', [
            'vendors' => $vendors,
            'userVendor' => $userVendor,
            'selectedVendorId' => $selectedVendorId,
        ]);
    }

    /**
     * Store a newly created food item.
     */
    public function store(Request $request)
    {
        $userVendor = $this->getUserVendor();

        $validated = $request->validate([
            'vendor_id' => [
                'required',
                'integer',
                'exists:vendors,id',
            ],
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'category' => [
                'nullable',
                'string',
                'max:255',
            ],
            'price' => [
                'required',
                'numeric',
                'min:0',
                'max:99999999.99',
            ],
            'description' => [
                'nullable',
                'string',
            ],
            'image' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:10240',
            ],
            'is_available' => [
                'nullable',
                'boolean',
            ],
            'return_to_vendor' => [
                'nullable',
                'boolean',
            ],
        ]);

        /*
        |--------------------------------------------------------------------------
        | Ownership Protection
        |--------------------------------------------------------------------------
        */

        if ($this->isAssignedVendorAdministrator()) {
            abort_unless(
                $userVendor
                    && (int) $validated['vendor_id'] === (int) $userVendor->id,
                403,
                'You can only create food items for your assigned vendor.'
            );
        }

        $returnToVendor = (bool) ($validated['return_to_vendor'] ?? false);
        unset($validated['return_to_vendor']);

        try {
            DB::transaction(function () use ($request, &$validated): void {
                if ($request->hasFile('image')) {
                    $validated['image'] = $request
                        ->file('image')
                        ->store('food-items', 'public');
                } else {
                    $validated['image'] = null;
                }

                $validated['is_available'] =
                    $validated['is_available'] ?? true;

                FoodItem::create($validated);
            });

            $redirect = $returnToVendor
                && Vendor::query()
                    ->whereKey($validated['vendor_id'])
                    ->where('is_active', true)
                    ->exists()
                ? redirect()->route('catalog.vendors.show', $validated['vendor_id'])
                : redirect()->route('food-items.index');

            return $redirect->with('success', 'Food item created successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()
                ->withInput()
                ->with(
                    'error',
                    'Unable to create the food item. Please try again.'
                );
        }
    }

    /**
     * Display the specified food item.
     */
    public function show(FoodItem $foodItem)
    {
        $this->authorizeOwnership($foodItem);

        $foodItem->load([
            'vendor',
            'reviews.user',
        ]);

        return Inertia::render('food-items/show', [
            'foodItem' => $foodItem,
        ]);
    }

    /**
     * Show the form for editing a food item.
     */
    public function edit(FoodItem $foodItem)
    {
        $this->authorizeOwnership($foodItem);

        $userVendor = $this->getUserVendor();

        $vendors = $this->scopeVendorsToUserVendor(Vendor::query())
            ->where('is_active', true)
            ->orderBy('name')
            ->get([
                'id',
                'name',
            ]);

        return Inertia::render('food-items/edit', [
            'foodItem' => $foodItem,
            'imageUrl' => $foodItem->image
                ? Storage::disk('public')->url($foodItem->image)
                : null,
            'vendors' => $vendors,
            'userVendor' => $userVendor,
        ]);
    }

    /**
     * Update an existing food item.
     */
    public function update(
        Request $request,
        FoodItem $foodItem,
        ReplacePublicImage $replacePublicImage,
    ) {
        $this->authorizeOwnership($foodItem);

        $userVendor = $this->getUserVendor();

        $validated = $request->validate([
            'vendor_id' => [
                'required',
                'integer',
                'exists:vendors,id',
            ],
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'category' => [
                'nullable',
                'string',
                'max:255',
            ],
            'price' => [
                'required',
                'numeric',
                'min:0',
                'max:99999999.99',
            ],
            'description' => [
                'nullable',
                'string',
            ],
            'image' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:10240',
            ],
            'is_available' => [
                'nullable',
                'boolean',
            ],
        ]);

        if ($userVendor) {
            abort_unless(
                (int) $validated['vendor_id'] === (int) $userVendor->id,
                403,
                'You cannot move this food item to another vendor.'
            );
        }

        try {
            if ($request->hasFile('image')) {
                $replacePublicImage->execute(
                    $foodItem,
                    $validated,
                    $request->file('image'),
                    'food-items',
                );
            } else {
                unset($validated['image']);

                $validated['is_available'] =
                    $validated['is_available'] ?? false;

                DB::transaction(fn () => $foodItem->update($validated));
            }

            return redirect()
                ->route('food-items.index')
                ->with(
                    'success',
                    'Food item updated successfully.'
                );
        } catch (Throwable $e) {
            report($e);

            return back()
                ->withInput()
                ->with(
                    'error',
                    'Unable to update the food item. Please try again.'
                );
        }
    }

    /**
     * Soft delete a food item.
     */
    public function destroy(FoodItem $foodItem)
    {
        $this->authorizeOwnership($foodItem);

        try {
            $foodItem->delete();

            return redirect()
                ->route('food-items.index')
                ->with(
                    'success',
                    'Food item moved to trash successfully.'
                );
        } catch (Throwable $e) {
            report($e);

            return back()
                ->with(
                    'error',
                    'Unable to delete the food item. Please try again.'
                );
        }
    }

    /**
     * Display deleted food items.
     */
    public function deleted()
    {
        $query = FoodItem::onlyTrashed()
            ->with('vendor:id,name')
            ->latest('deleted_at');

        $this->scopeToUserVendor($query);

        return Inertia::render('food-items/deleted', [
            'foodItems' => $query
                ->paginate(10)
                ->withQueryString(),
        ]);
    }

    /**
     * Restore a soft-deleted food item.
     */
    public function restore(FoodItem $foodItem)
    {
        $this->authorizeOwnership($foodItem);

        try {
            $foodItem->restore();

            return redirect()
                ->route('food-items.deleted')
                ->with(
                    'success',
                    'Food item restored successfully.'
                );
        } catch (Throwable $e) {
            report($e);

            return back()
                ->with(
                    'error',
                    'Unable to restore the food item. Please try again.'
                );
        }
    }

    /**
     * Permanently delete a food item.
     */
    public function forceDelete(FoodItem $foodItem)
    {
        $this->authorizeOwnership($foodItem);

        try {
            if ($foodItem->image) {
                Storage::disk('public')->delete(
                    $foodItem->image
                );
            }

            $foodItem->forceDelete();

            return redirect()
                ->route('food-items.deleted')
                ->with(
                    'success',
                    'Food item permanently deleted.'
                );
        } catch (Throwable $e) {
            report($e);

            return back()
                ->with(
                    'error',
                    'Unable to permanently delete the food item. Please try again.'
                );
        }
    }
}
