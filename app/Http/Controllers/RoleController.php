<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Throwable;

class RoleController extends Controller
{
    /**
     * Display all roles.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));

        $roles = Role::query()
            ->with('permissions:id,name')
            ->withCount('permissions')
            ->when($search !== '', function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%");
            })
            ->orderByRaw(
                "CASE WHEN name = 'Super Admin' THEN 0 ELSE 1 END"
            )
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        $totalPermissions = Permission::count();

        $protectedRoles = Role::where('name', 'Super Admin')->count();

        return Inertia::render('roles/index', [
            'roles' => $roles,
            'filters' => [
                'search' => $search,
            ],
            'stats' => [
                'total_roles' => Role::count(),
                'total_permissions' => $totalPermissions,
                'protected_roles' => $protectedRoles,
            ],
        ]);
    }

    /**
     * Show the create role form.
     */
    public function create(): Response
    {
        return Inertia::render('roles/create', [
            'permissions' => $this->permissionGroups(),
        ]);
    }

    /**
     * Store a new role.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                'unique:roles,name',
            ],
            'permissions' => [
                'nullable',
                'array',
            ],
            'permissions.*' => [
                'integer',
                Rule::exists('permissions', 'id')
                    ->where(fn ($query) => $query->where('guard_name', 'web')),
            ],
        ]);

        try {
            DB::transaction(function () use ($validated): void {
                $role = Role::create([
                    'name' => $validated['name'],
                    'guard_name' => 'web',
                ]);

                $permissions = Permission::whereIn(
                    'id',
                    $validated['permissions'] ?? []
                )
                    ->where('guard_name', 'web')
                    ->get();

                $role->syncPermissions($permissions);
            });

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => 'Role created successfully.',
            ]);

            return redirect()->route('roles.index');
        } catch (Throwable $e) {
            report($e);

            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Unable to create the role. Please try again.',
            ]);

            return back()->withInput();
        }
    }

    /**
     * Show the edit role form.
     */
    public function edit(Role $role): Response
    {
        return Inertia::render('roles/edit', [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'guard_name' => $role->guard_name,
                'permissions' => $role->permissions()
                    ->pluck('id')
                    ->values()
                    ->all(),
            ],
            'permissions' => $this->permissionGroups(),
            'protected' => $role->name === 'Super Admin',
        ]);
    }

    /**
     * Update a role.
     */
    public function update(Request $request, Role $role)
    {
        if ($role->name === 'Super Admin') {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'The Super Admin role is protected and cannot be modified.',
            ]);

            return back();
        }

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                'unique:roles,name,' . $role->id,
            ],
            'permissions' => [
                'nullable',
                'array',
            ],
            'permissions.*' => [
                'integer',
                Rule::exists('permissions', 'id')
                    ->where(fn ($query) => $query->where('guard_name', 'web')),
            ],
        ]);

        try {
            DB::transaction(function () use ($validated, $role): void {
                $role->update([
                    'name' => $validated['name'],
                ]);

                $permissions = Permission::whereIn(
                    'id',
                    $validated['permissions'] ?? []
                )
                    ->where('guard_name', 'web')
                    ->get();

                $role->syncPermissions($permissions);
            });

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => 'Role updated successfully.',
            ]);

            return redirect()->route('roles.index');
        } catch (Throwable $e) {
            report($e);

            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Unable to update the role. Please try again.',
            ]);

            return back()->withInput();
        }
    }

    /**
     * Delete a role.
     */
    public function destroy(Role $role)
    {
        if ($role->name === 'Super Admin') {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'The Super Admin role is protected and cannot be deleted.',
            ]);

            return back();
        }

        try {
            $role->delete();

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => 'Role deleted successfully.',
            ]);

            return redirect()->route('roles.index');
        } catch (Throwable $e) {
            report($e);

            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Unable to delete the role. Please try again.',
            ]);

            return back();
        }
    }

    /**
     * Build permission groups for the role form.
     */
    private function permissionGroups(): array
    {
        return Permission::query()
            ->where('guard_name', 'web')
            ->orderBy('name')
            ->get(['id', 'name'])
            ->groupBy(function (Permission $permission) {
                return str_contains($permission->name, '.')
                    ? ucfirst(str_replace(
                        '_',
                        ' ',
                        explode('.', $permission->name)[0]
                    ))
                    : 'General';
            })
            ->map(function ($permissions, $category) {
                return [
                    'category' => $category,
                    'permissions' => $permissions
                        ->map(fn (Permission $permission) => [
                            'id' => $permission->id,
                            'name' => $permission->name,
                        ])
                        ->values()
                        ->all(),
                ];
            })
            ->values()
            ->all();
    }
}