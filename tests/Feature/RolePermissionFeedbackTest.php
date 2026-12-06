<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RolePermissionFeedbackTest extends TestCase
{
    use RefreshDatabase;

    public function test_role_and_permission_changes_return_inertia_toast_feedback(): void
    {
        $manager = User::factory()->create();
        $manager->givePermissionTo(Permission::create([
            'name' => 'settings.manage_roles',
            'guard_name' => 'web',
        ]));
        $manager->givePermissionTo(Permission::create([
            'name' => 'settings.manage_permissions',
            'guard_name' => 'web',
        ]));

        $this->actingAs($manager)
            ->post(route('roles.store'), [
                'name' => 'Auditor',
                'permissions' => [],
            ])
            ->assertRedirect(route('roles.index'))
            ->assertInertiaFlash('toast', [
                'type' => 'success',
                'message' => 'Role created successfully.',
            ]);

        $this->post(route('permissions.store'), [
            'name' => 'audit.view',
            'guard_name' => 'web',
        ])
            ->assertRedirect(route('permissions.index'))
            ->assertInertiaFlash('toast', [
                'type' => 'success',
                'message' => 'Permission created successfully.',
            ]);
    }

    public function test_permissions_cannot_be_created_or_changed_to_an_unsupported_guard(): void
    {
        $manager = User::factory()->create();
        $manager->givePermissionTo(Permission::create([
            'name' => 'settings.manage_permissions',
            'guard_name' => 'web',
        ]));
        $permission = Permission::create([
            'name' => 'reports.view',
            'guard_name' => 'web',
        ]);

        $this->actingAs($manager)
            ->post(route('permissions.store'), [
                'name' => 'reports.export',
                'guard_name' => 'api',
            ])
            ->assertSessionHasErrors('guard_name');

        $this->put(route('permissions.update', $permission), [
            'name' => 'reports.view',
            'guard_name' => 'api',
        ])
            ->assertSessionHasErrors('guard_name');

        $this->assertSame('web', $permission->fresh()->guard_name);
    }

    public function test_roles_cannot_be_assigned_permissions_from_an_unsupported_guard(): void
    {
        $manager = User::factory()->create();
        $manager->givePermissionTo(Permission::create([
            'name' => 'settings.manage_roles',
            'guard_name' => 'web',
        ]));
        $apiPermission = Permission::create([
            'name' => 'reports.export',
            'guard_name' => 'api',
        ]);

        $this->actingAs($manager)
            ->post(route('roles.store'), [
                'name' => 'Auditor',
                'permissions' => [$apiPermission->id],
            ])
            ->assertSessionHasErrors('permissions.0');

        $this->assertDatabaseMissing('roles', [
            'name' => 'Auditor',
            'guard_name' => 'web',
        ]);
    }
}
