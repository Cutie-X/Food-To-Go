<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Throwable;

class PermissionController extends Controller
{
    /**
     * Display all permissions.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $category = trim((string) $request->input('category', ''));
        $guard = trim((string) $request->input('guard', ''));
        $module = trim((string) $request->input('module', ''));

        /*
        |--------------------------------------------------------------------------
        | Permission Query
        |--------------------------------------------------------------------------
        */

        $permissions = Permission::query()
            ->with('roles:id,name')
            ->withCount('roles')

            // Search by complete permission name.
            ->when($search !== '', function ($query) use ($search) {
                $query->where(
                    'name',
                    'like',
                    "%{$search}%"
                );
            })

            // Filter by guard.
            ->when($guard !== '', function ($query) use ($guard) {
                $query->where(
                    'guard_name',
                    $guard
                );
            })

            // Filter by calculated category.
            ->when($category !== '', function ($query) use ($category) {
                $actions = $this->getCategoryActions($category);

                if (empty($actions)) {
                    $query->whereRaw('1 = 0');

                    return;
                }

                $query->where(function ($query) use ($actions) {
                    foreach ($actions as $action) {
                        $query->orWhere(
                            'name',
                            'like',
                            '%.' . $action
                        );
                    }
                });
            })

            // Filter by module.
            ->when($module !== '', function ($query) use ($module) {
                $moduleName = strtolower(
                    str_replace(' ', '_', $module)
                );

                $query->where(
                    'name',
                    'like',
                    $moduleName . '.%'
                );
            })

            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        /*
        |--------------------------------------------------------------------------
        | Transform Permission Results
        |--------------------------------------------------------------------------
        */

        $permissions->through(function (Permission $permission) {
            return [
                'id' => $permission->id,
                'name' => $permission->name,
                'guard_name' => $permission->guard_name,

                'module' => $this->getModule(
                    $permission->name
                ),

                'category' => $this->getCategory(
                    $permission->name
                ),

                'roles_count' => $permission->roles_count,

                'roles' => $permission->roles
                    ->map(fn ($role) => [
                        'id' => $role->id,
                        'name' => $role->name,
                    ])
                    ->values()
                    ->all(),
            ];
        });

        /*
        |--------------------------------------------------------------------------
        | Filter Options
        |--------------------------------------------------------------------------
        */

        $allPermissions = Permission::query()
            ->select([
                'name',
                'guard_name',
            ])
            ->get();

        $categories = $allPermissions
            ->map(
                fn (Permission $permission) =>
                    $this->getCategory($permission->name)
            )
            ->unique()
            ->sort()
            ->values()
            ->all();

        $modules = $allPermissions
            ->map(
                fn (Permission $permission) =>
                    $this->getModule($permission->name)
            )
            ->unique()
            ->sort()
            ->values()
            ->all();

        $guards = $allPermissions
            ->pluck('guard_name')
            ->unique()
            ->sort()
            ->values()
            ->all();

        /*
        |--------------------------------------------------------------------------
        | Response
        |--------------------------------------------------------------------------
        */

        return Inertia::render('permissions/index', [
            'permissions' => $permissions,

            'filters' => [
                'search' => $search,
                'category' => $category,
                'guard' => $guard,
                'module' => $module,
            ],

            'filtersData' => [
                'categories' => $categories,
                'modules' => $modules,
                'guards' => $guards,
            ],

            'stats' => [
                'total_permissions' => Permission::count(),
                'active_guards' => count($guards),
                'categories' => count($categories),
            ],
        ]);
    }

    /**
     * Show the create permission form.
     */
    public function create(): Response
    {
        return Inertia::render('permissions/create');
    }

    /**
     * Store a new permission.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                'regex:/^[a-z0-9_]+\.[a-z0-9_]+$/',
                'unique:permissions,name',
            ],

            'guard_name' => [
                'required',
                'string',
                Rule::in(['web']),
            ],
        ]);

        try {
            Permission::create([
                'name' => $validated['name'],
                'guard_name' => $validated['guard_name'],
            ]);

            app()
                ->make(
                    \Spatie\Permission\PermissionRegistrar::class
                )
                ->forgetCachedPermissions();

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => 'Permission created successfully.',
            ]);

            return redirect()->route('permissions.index');
        } catch (Throwable $e) {
            report($e);

            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Unable to create the permission. Please try again.',
            ]);

            return back()->withInput();
        }
    }

    /**
     * Show the edit permission form.
     */
    public function edit(Permission $permission): Response
    {
        return Inertia::render('permissions/edit', [
            'permission' => [
                'id' => $permission->id,
                'name' => $permission->name,
                'guard_name' => $permission->guard_name,
            ],
        ]);
    }

    /**
     * Update a permission.
     */
    public function update(
        Request $request,
        Permission $permission
    ) {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                'regex:/^[a-z0-9_]+\.[a-z0-9_]+$/',
                'unique:permissions,name,' . $permission->id,
            ],

            'guard_name' => [
                'required',
                'string',
                Rule::in(['web']),
            ],
        ]);

        try {
            DB::transaction(function () use (
                $permission,
                $validated
            ): void {
                $permission->update([
                    'name' => $validated['name'],
                    'guard_name' => $validated['guard_name'],
                ]);
            });

            app()
                ->make(
                    \Spatie\Permission\PermissionRegistrar::class
                )
                ->forgetCachedPermissions();

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => 'Permission updated successfully.',
            ]);

            return redirect()->route('permissions.index');
        } catch (Throwable $e) {
            report($e);

            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Unable to update the permission. Please try again.',
            ]);

            return back()->withInput();
        }
    }

    /**
     * Delete a permission.
     */
    public function destroy(Permission $permission)
    {
        try {
            DB::transaction(function () use ($permission): void {
                $permission->roles()->detach();

                $permission->delete();
            });

            app()
                ->make(
                    \Spatie\Permission\PermissionRegistrar::class
                )
                ->forgetCachedPermissions();

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => 'Permission deleted successfully.',
            ]);

            return redirect()->route('permissions.index');
        } catch (Throwable $e) {
            report($e);

            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Unable to delete the permission. Please try again.',
            ]);

            return back();
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Permission Helpers
    |--------------------------------------------------------------------------
    */

    /**
     * Get the module from a permission name.
     *
     * Example:
     *
     * users.view -> Users
     * food.edit  -> Food
     */
    private function getModule(string $permission): string
    {
        $module = explode('.', $permission)[0] ?? 'general';

        return ucfirst(
            str_replace('_', ' ', $module)
        );
    }

    /**
     * Get the category from a permission name.
     *
     * Example:
     *
     * users.view        -> Access & Discovery
     * users.edit        -> Management
     * users.delete      -> Data Management
     * reports.export    -> Reporting
     */
    private function getCategory(string $permission): string
    {
        $action = explode('.', $permission)[1] ?? 'general';

        $action = str_replace('_', ' ', $action);

        return match (true) {
            str_contains($action, 'delete'),
            str_contains($action, 'remove'),
            str_contains($action, 'restore') => 'Data Management',

            str_contains($action, 'view'),
            str_contains($action, 'browse'),
            str_contains($action, 'search'),
            str_contains($action, 'filter'),
            str_contains($action, 'sort') => 'Access & Discovery',

            str_contains($action, 'create'),
            str_contains($action, 'generate') => 'Creation',

            str_contains($action, 'edit'),
            str_contains($action, 'change'),
            str_contains($action, 'manage'),
            str_contains($action, 'assign') => 'Management',

            str_contains($action, 'export'),
            str_contains($action, 'download') => 'Reporting',

            str_contains($action, 'moderate'),
            str_contains($action, 'hide'),
            str_contains($action, 'report'),
            str_contains($action, 'respond') => 'Moderation',

            default => 'General',
        };
    }

    /**
     * Get the permission actions belonging to a category.
     *
     * This is used by the database query so that the
     * category filter matches the calculated category.
     */
    private function getCategoryActions(string $category): array
    {
        return match ($category) {
            'Data Management' => [
                'delete',
                'force_delete',
                'remove',
                'restore',
            ],

            'Access & Discovery' => [
                'view',
                'view_details',
                'browse',
                'search',
                'filter',
                'sort',
            ],

            'Creation' => [
                'create',
                'generate',
            ],

            'Management' => [
                'edit',
                'change_role',
                'change_status',
                'change_email',
                'change_password',
                'manage_assigned_vendor',
                'manage_users',
                'manage_roles',
                'manage_permissions',
                'manage_theme',
                'manage_system',
                'manage_price',
                'manage_category',
                'manage_image',
                'assign_admin',
            ],

            'Reporting' => [
                'export',
                'download',
            ],

            'Moderation' => [
                'moderate',
                'hide',
                'report',
                'respond',
            ],

            'General' => [
                'general',
            ],

            default => [],
        };
    }
}