<?php

namespace App\Http\Controllers;

use App\Actions\ReplacePublicImage;
use App\Models\User;
use App\Models\Vendor;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class VendorController extends Controller
{
    /**
     * Display a listing of vendors.
     */
    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        $isManagingOwnVendor = ! $user->hasRole('Super Admin')
            && $user->can('vendors.manage_assigned_vendor');
        $vendor = $user->vendor;

        if ($isManagingOwnVendor && $vendor !== null) {
            return redirect()->route('vendors.edit', $vendor);
        }

        $search = $request->input('search');

        $vendors = $this->scopeAssignedVendors(
            Vendor::query(),
            $user,
        )
            ->with('user')
            ->when($search, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%")
                        ->orWhereHas('user', function ($query) use ($search) {
                            $query->where('name', 'like', "%{$search}%")
                                ->orWhere('email', 'like', "%{$search}%");
                        });
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('vendors/index', [
            'vendors' => $vendors,
            'isManagingOwnVendor' => $isManagingOwnVendor,
            'filters' => [
                'search' => $search,
            ],
            'stats' => [
                'total' => $this->scopeAssignedVendors(
                    Vendor::query(),
                    $user,
                )->count(),
                'active' => $this->scopeAssignedVendors(
                    Vendor::query(),
                    $user,
                )->where('is_active', true)->count(),
                'inactive' => $this->scopeAssignedVendors(
                    Vendor::query(),
                    $user,
                )->where('is_active', false)->count(),
            ],
        ]);
    }

    /**
     * Show the form for creating a new vendor.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('vendors/create', [
            'canAssignAdministrator' => $this->canAssignAdministrator($request->user()),
            'eligibleAdministrators' => $this->canAssignAdministrator($request->user())
                ? $this->eligibleVendorAdministrators()
                : [],
        ]);
    }

    /**
     * Store a newly created vendor.
     */
    public function store(Request $request): RedirectResponse
    {
        $canAssignAdministrator = $this->canAssignAdministrator($request->user());
        $rules = [
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'location' => [
                'required',
                'string',
                'max:255',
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
            'is_active' => [
                'boolean',
            ],
        ];

        $rules['user_id'] = $canAssignAdministrator
            ? [
                'required',
                'integer',
                $this->eligibleVendorAdministratorRule(),
                'unique:vendors,user_id',
            ]
            : ['prohibited'];

        $validated = $request->validate($rules);

        if (! $canAssignAdministrator) {
            $validated['user_id'] = $request->user()->id;
        }

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store(
                'vendors',
                'public'
            );
        } else {
            $validated['image'] = null;
        }

        Vendor::create($validated);

        return redirect()
            ->route('vendors.index')
            ->with('success', 'Vendor created successfully.');
    }

    /**
     * Display the specified vendor.
     */
    public function show(Request $request, Vendor $vendor): Response
    {
        $this->authorizeVendorAccess($request->user(), $vendor);

        $vendor->load([
            'user',
            'foodItems',
            'reviews.user',
        ]);

        return Inertia::render('vendors/show', [
            'vendor' => $vendor,
        ]);
    }

    /**
     * Show the form for editing a vendor.
     */
    public function edit(Request $request, Vendor $vendor): Response
    {
        $this->authorizeVendorAccess($request->user(), $vendor);

        $user = $request->user();
        $canAssignAdministrator = $this->canAssignAdministrator($user);
        $isManagingOwnVendor = ! $user->hasRole('Super Admin')
            && $user->can('vendors.manage_assigned_vendor');

        return Inertia::render('vendors/edit', [
            'vendor' => $vendor->load('user'),
            'isManagingOwnVendor' => $isManagingOwnVendor,
            'canAssignAdministrator' => $canAssignAdministrator,
            'eligibleAdministrators' => $canAssignAdministrator
                ? $this->eligibleVendorAdministrators($vendor)
                : [],
        ]);
    }

    /**
     * Update an existing vendor.
     */
    public function update(
        Request $request,
        Vendor $vendor,
        ReplacePublicImage $replacePublicImage,
    ): RedirectResponse {
        $this->authorizeVendorAccess($request->user(), $vendor);

        $canAssignAdministrator = $this->canAssignAdministrator($request->user());
        $rules = [
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'location' => [
                'required',
                'string',
                'max:255',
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
            'is_active' => [
                'boolean',
            ],
        ];

        $rules['user_id'] = $canAssignAdministrator
            ? [
                'required',
                'integer',
                $this->eligibleVendorAdministratorRule(),
                Rule::unique('vendors', 'user_id')->ignore($vendor->id),
            ]
            : ['prohibited'];

        $validated = $request->validate($rules);

        try {
            if ($request->hasFile('image')) {
                $replacePublicImage->execute(
                    $vendor,
                    $validated,
                    $request->file('image'),
                    'vendors',
                );
            } else {
                $vendor->update($validated);
            }
        } catch (Throwable $exception) {
            report($exception);

            return back()
                ->withInput()
                ->with('error', 'Unable to update the vendor. Please try again.');
        }

        return redirect()
            ->route('vendors.index')
            ->with('success', 'Vendor updated successfully.');
    }

    /**
     * Soft delete a vendor.
     */
    public function destroy(Request $request, Vendor $vendor): RedirectResponse
    {
        $this->authorizeVendorAccess($request->user(), $vendor);

        $vendor->delete();

        return redirect()
            ->route('vendors.index')
            ->with('success', 'Vendor moved to trash successfully.');
    }

    /**
     * Display deleted vendors.
     */
    public function deleted(Request $request): Response
    {
        $search = $request->input('search');

        $vendors = $this->scopeAssignedVendors(
            Vendor::onlyTrashed(),
            $request->user(),
        )
            ->with('user')
            ->when($search, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%")
                        ->orWhereHas('user', function ($query) use ($search) {
                            $query->where('name', 'like', "%{$search}%")
                                ->orWhere('email', 'like', "%{$search}%");
                        });
                });
            })
            ->latest('deleted_at')
            ->paginate(10)
            ->withQueryString();

        $vendors->through(function (Vendor $vendor) {
            return [
                'id' => $vendor->id,
                'name' => $vendor->name,
                'location' => $vendor->location,
                'description' => $vendor->description,
                'image' => $vendor->image,
                'is_active' => $vendor->is_active,
                'deleted_at' => $vendor->deleted_at,
                'user' => $vendor->user
                    ? [
                        'id' => $vendor->user->id,
                        'name' => $vendor->user->name,
                        'email' => $vendor->user->email,
                    ]
                    : null,
            ];
        });

        return Inertia::render('vendors/deleted', [
            'vendors' => $vendors,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    /**
     * Restore a deleted vendor.
     */
    public function restore(Request $request, int $vendor): RedirectResponse
    {
        $deletedVendor = $this->scopeAssignedVendors(
            Vendor::onlyTrashed(),
            $request->user(),
        )->findOrFail($vendor);

        $deletedVendor->restore();

        return redirect()
            ->route('vendors.deleted')
            ->with('success', 'Vendor restored successfully.');
    }

    /**
     * Permanently delete a vendor.
     */
    public function forceDelete(Request $request, int $vendor): RedirectResponse
    {
        $deletedVendor = $this->scopeAssignedVendors(
            Vendor::onlyTrashed(),
            $request->user(),
        )->findOrFail($vendor);

        /*
        |--------------------------------------------------------------------------
        | Delete Vendor Image
        |--------------------------------------------------------------------------
        */
        if ($deletedVendor->image) {
            Storage::disk('public')->delete($deletedVendor->image);
        }

        $deletedVendor->forceDelete();

        return redirect()
            ->route('vendors.deleted')
            ->with('success', 'Vendor permanently deleted.');
    }

    /**
     * Get eligible vendor administrators.
     */
    private function eligibleVendorAdministrators(?Vendor $vendor = null): Collection
    {
        return $this->eligibleVendorAdministratorQuery()
            ->when($vendor, function (Builder $query) use ($vendor): void {
                $query->where(function (Builder $query) use ($vendor): void {
                    $query->whereDoesntHave('vendor')
                        ->orWhere('id', $vendor->user_id);
                });
            }, function (Builder $query): void {
                $query->whereDoesntHave('vendor');
            })
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'email',
            ]);
    }

    /**
     * Get users who are eligible to administer vendors.
     */
    private function eligibleVendorAdministratorQuery(): Builder
    {
        return User::permission('vendors.manage_assigned_vendor');
    }

    private function canAssignAdministrator(User $user): bool
    {
        return $user->hasRole('Super Admin')
            || $user->can('vendors.assign_admin');
    }

    private function scopeAssignedVendors(Builder $query, User $user): Builder
    {
        if (
            ! $user->hasRole('Super Admin')
            && $user->can('vendors.manage_assigned_vendor')
        ) {
            $query->whereBelongsTo($user);
        }

        return $query;
    }

    private function authorizeVendorAccess(User $user, Vendor $vendor): void
    {
        abort_unless(
            $user->hasRole('Super Admin')
                || ! $user->can('vendors.manage_assigned_vendor')
                || (int) $vendor->user_id === $user->id,
            403,
        );
    }

    /**
     * Validate vendor administrator eligibility.
     */
    private function eligibleVendorAdministratorRule(): Closure
    {
        return function (
            string $attribute,
            mixed $value,
            Closure $fail
        ): void {
            if (
                ! $this->eligibleVendorAdministratorQuery()
                    ->where('id', $value)
                    ->exists()
            ) {
                $fail(
                    'The selected user is not eligible to administer a vendor.'
                );
            }
        };
    }
}
