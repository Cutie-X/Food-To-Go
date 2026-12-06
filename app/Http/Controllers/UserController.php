<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    /**
     * Get all available roles.
     */
    private function getRoles(?User $assigner = null): Collection
    {
        return Role::query()
            ->where('guard_name', 'web')
            ->when(
                $assigner && ! $assigner->hasRole('Super Admin'),
                fn ($query) => $query->where('name', '!=', 'Super Admin'),
            )
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Role $role) => [
                'value' => $role->name,
                'label' => $role->name,
            ])
            ->values();
    }

    /**
     * Display a listing of users.
     */
    public function index(Request $request): Response
    {
        $search = $request->input('search');

        $users = User::query()
            ->with('roles')
            ->when($search, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhereHas('roles', function ($query) use ($search) {
                            $query->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $users->through(function (User $user) {
            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'email_verified_at' => $user->email_verified_at,
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
                'roles' => $user->getRoleNames()->values()->all(),
            ];
        });

        return Inertia::render('users/index', [
            'users' => $users,

            'filters' => [
                'search' => $search,
            ],

            'stats' => [
                'total' => User::count(),
                'verified' => User::whereNotNull('email_verified_at')->count(),
                'unverified' => User::whereNull('email_verified_at')->count(),
            ],

            'roles' => $this->getRoles(),
        ]);
    }

    /**
     * Show the form for creating a user.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('users/create', [
            'roles' => $request->user()->can('users.change_role')
                ? $this->getRoles($request->user())
                : [],
        ]);
    }

    /**
     * Store a newly created user.
     */
    public function store(Request $request): RedirectResponse
    {
        $canChangeRole = $request->user()->can('users.change_role');

        if ($request->filled('role') && ! $canChangeRole) {
            abort(403, 'You do not have permission to assign user roles.');
        }

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
            ],

            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                'unique:users,email',
            ],

            'password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
            ],

            'role' => [
                'nullable',
                'string',
                Rule::exists('roles', 'name')
                    ->where(
                        fn ($query) => $query->where('guard_name', 'web')
                    ),
            ],
        ]);

        if ($canChangeRole && ! empty($validated['role'])) {
            $this->ensureRoleMayBeAssigned($request, $validated['role']);
        }

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
        ]);

        if ($canChangeRole && ! empty($validated['role'])) {
            $user->assignRole($validated['role']);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'User created successfully.',
        ]);

        return redirect()->route('users.index');
    }

    /**
     * Display the specified user.
     */
    public function show(User $user): Response
    {
        $user->load('roles');

        return Inertia::render('users/show', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'email_verified_at' => $user->email_verified_at,
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
                'roles' => $user->getRoleNames()->values()->all(),
                'permissions' => $user
                    ->getAllPermissions()
                    ->pluck('name')
                    ->values()
                    ->all(),
            ],
        ]);
    }

    /**
     * Show the form for editing the specified user.
     */
    public function edit(Request $request, User $user): Response
    {
        $user->load('roles');

        return Inertia::render('users/edit', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'email_verified_at' => $user->email_verified_at,
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
                'role' => $user->getRoleNames()->first(),
                'roles' => $user->getRoleNames()->values()->all(),
            ],

            'roles' => $request->user()->can('users.change_role')
                ? $this->getRoles($request->user())
                : [],
        ]);
    }

    /**
     * Update the specified user.
     */
    public function update(Request $request, User $user): RedirectResponse
    {
        $canChangeRole = $request->user()->can('users.change_role');

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
            ],

            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                'unique:users,email,'.$user->id,
            ],

            'password' => [
                'nullable',
                'string',
                'min:8',
                'confirmed',
            ],

            'role' => [
                'nullable',
                'string',
                Rule::exists('roles', 'name')
                    ->where(
                        fn ($query) => $query->where('guard_name', 'web')
                    ),
            ],
        ]);

        /*
        |--------------------------------------------------------------------------
        | Update Role
        |--------------------------------------------------------------------------
        |
        | Changing a user's role requires users.change_role.
        |
        */

        $currentRole = $user->getRoleNames()->first();
        $newRole = $validated['role'] ?? null;

        if ($newRole !== null && $currentRole !== $newRole) {
            if (! $canChangeRole) {
                abort(403, 'You do not have permission to change user roles.');
            }

            $this->ensureRoleMayBeAssigned($request, $newRole);
        }

        /*
        |--------------------------------------------------------------------------
        | Update basic account information
        |--------------------------------------------------------------------------
        */

        $userData = [
            'name' => $validated['name'],
            'email' => $validated['email'],
        ];

        if (! empty($validated['password'])) {
            $userData['password'] = $validated['password'];
        }

        $user->update($userData);

        if ($newRole !== null && $currentRole !== $newRole) {
            $user->syncRoles([$newRole]);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'User updated successfully.',
        ]);

        return redirect()->route('users.index');
    }

    /**
     * Remove the specified user.
     */
    public function destroy(User $user): RedirectResponse
    {
        $user->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'User deleted successfully.',
        ]);

        return redirect()->route('users.index');
    }

    public function deleted(Request $request): Response
    {
        $search = $request->input('search');

        $users = User::onlyTrashed()
            ->with('roles')
            ->when($search, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhereHas('roles', function ($query) use ($search) {
                            $query->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->latest('deleted_at')
            ->paginate(10)
            ->withQueryString();

        $users->through(function (User $user) {
            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'deleted_at' => $user->deleted_at,
                'roles' => $user->getRoleNames()->values()->all(),
            ];
        });

        return Inertia::render('users/deleted', [
            'users' => $users,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function restore(int $user): RedirectResponse
    {
        $deletedUser = User::onlyTrashed()->findOrFail($user);

        $deletedUser->restore();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'User restored successfully.',
        ]);

        return redirect()->route('users.deleted');
    }

    public function forceDelete(int $user): RedirectResponse
    {
        $deletedUser = User::onlyTrashed()->findOrFail($user);

        $deletedUser->forceDelete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'User permanently deleted.',
        ]);

        return redirect()->route('users.deleted');
    }

    private function ensureRoleMayBeAssigned(Request $request, string $role): void
    {
        abort_if(
            $role === 'Super Admin' && ! $request->user()->hasRole('Super Admin'),
            403,
            'Only a Super Admin can assign the Super Admin role.'
        );
    }
}
