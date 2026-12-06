<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_creator_without_change_role_permission_can_create_a_user_without_a_role(): void
    {
        $creator = $this->userWithPermissions('users.create');

        $this->actingAs($creator)
            ->post(route('users.store'), $this->userData())
            ->assertRedirect(route('users.index'))
            ->assertInertiaFlash('toast', [
                'type' => 'success',
                'message' => 'User created successfully.',
            ]);

        $createdUser = User::query()->where('email', 'new.user@example.com')->firstOrFail();

        $this->assertEmpty($createdUser->getRoleNames());
    }

    public function test_user_creator_without_change_role_permission_cannot_assign_a_role(): void
    {
        $creator = $this->userWithPermissions('users.create');
        $role = Role::create(['name' => 'Operations Manager', 'guard_name' => 'web']);

        $this->actingAs($creator)
            ->post(route('users.store'), $this->userData(['role' => $role->name]))
            ->assertForbidden();

        $this->assertDatabaseMissing('users', ['email' => 'new.user@example.com']);
    }

    public function test_user_creator_with_change_role_permission_can_assign_a_valid_spatie_role(): void
    {
        $creator = $this->userWithPermissions('users.create', 'users.change_role');
        $role = Role::create(['name' => 'Operations Manager', 'guard_name' => 'web']);

        $this->actingAs($creator)
            ->post(route('users.store'), $this->userData(['role' => $role->name]))
            ->assertRedirect(route('users.index'));

        $createdUser = User::query()->where('email', 'new.user@example.com')->firstOrFail();

        $this->assertTrue($createdUser->hasRole($role));
    }

    public function test_user_editor_without_change_role_permission_cannot_change_a_role_by_manipulating_the_request(): void
    {
        $editor = $this->userWithPermissions('users.edit');
        $currentRole = Role::create(['name' => 'Support Agent', 'guard_name' => 'web']);
        $requestedRole = Role::create(['name' => 'Operations Manager', 'guard_name' => 'web']);
        $user = User::factory()->create(['name' => 'Original Name']);
        $user->assignRole($currentRole);

        $this->actingAs($editor)
            ->put(route('users.update', $user), $this->userData([
                'name' => 'Manipulated Name',
                'email' => $user->email,
                'role' => $requestedRole->name,
            ]))
            ->assertForbidden();

        $user->refresh();

        $this->assertSame('Original Name', $user->name);
        $this->assertTrue($user->hasRole($currentRole));
        $this->assertFalse($user->hasRole($requestedRole));
    }

    public function test_user_editor_without_change_role_permission_can_update_basic_information(): void
    {
        $editor = $this->userWithPermissions('users.edit');
        $role = Role::create(['name' => 'Support Agent', 'guard_name' => 'web']);
        $user = User::factory()->create();
        $user->assignRole($role);

        $this->actingAs($editor)
            ->put(route('users.update', $user), $this->userData([
                'name' => 'Updated Name',
                'email' => $user->email,
            ]))
            ->assertRedirect(route('users.index'));

        $user->refresh();

        $this->assertSame('Updated Name', $user->name);
        $this->assertTrue($user->hasRole($role));
    }

    public function test_user_editor_with_change_role_permission_can_change_a_role(): void
    {
        $editor = $this->userWithPermissions('users.edit', 'users.change_role');
        $currentRole = Role::create(['name' => 'Support Agent', 'guard_name' => 'web']);
        $requestedRole = Role::create(['name' => 'Operations Manager', 'guard_name' => 'web']);
        $user = User::factory()->create();
        $user->assignRole($currentRole);

        $this->actingAs($editor)
            ->put(route('users.update', $user), $this->userData([
                'email' => $user->email,
                'role' => $requestedRole->name,
            ]))
            ->assertRedirect(route('users.index'));

        $user->refresh();

        $this->assertTrue($user->hasRole($requestedRole));
        $this->assertFalse($user->hasRole($currentRole));
    }

    public function test_user_manager_cannot_assign_the_super_admin_role(): void
    {
        $manager = $this->userWithPermissions('users.create', 'users.change_role');
        Role::create(['name' => 'Super Admin', 'guard_name' => 'web']);

        $this->actingAs($manager)
            ->post(route('users.store'), $this->userData(['role' => 'Super Admin']))
            ->assertForbidden();

        $this->assertDatabaseMissing('users', ['email' => 'new.user@example.com']);
    }

    public function test_super_admin_can_assign_the_super_admin_role(): void
    {
        $superAdmin = $this->userWithPermissions('users.create', 'users.change_role');
        $superAdminRole = Role::create(['name' => 'Super Admin', 'guard_name' => 'web']);
        $superAdmin->assignRole($superAdminRole);

        $this->actingAs($superAdmin)
            ->post(route('users.store'), $this->userData(['role' => 'Super Admin']))
            ->assertRedirect(route('users.index'));

        $createdUser = User::query()->where('email', 'new.user@example.com')->firstOrFail();

        $this->assertTrue($createdUser->hasRole($superAdminRole));
    }

    public function test_user_details_are_rendered(): void
    {
        $viewer = $this->userWithPermissions('users.view_details');
        $user = User::factory()->create();

        $this->actingAs($viewer)
            ->get(route('users.show', $user))
            ->assertOk();
    }

    public function test_seeded_super_admin_can_use_all_user_management_endpoints(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $superAdmin = User::factory()->create();
        $superAdmin->assignRole('Super Admin');
        $user = User::factory()->create();

        $this->actingAs($superAdmin)
            ->get(route('users.index'))
            ->assertOk();

        $this->get(route('users.create'))->assertOk();
        $this->get(route('users.deleted'))->assertOk();
        $this->get(route('users.show', $user))->assertOk();
        $this->get(route('users.edit', $user))->assertOk();

        $this->post(route('users.store'), $this->userData(['email' => 'admin.created@example.com']))
            ->assertRedirect(route('users.index'));

        $this->put(route('users.update', $user), $this->userData([
            'name' => 'Updated by Super Admin',
            'email' => $user->email,
            'role' => 'Customer',
        ]))
            ->assertRedirect(route('users.index'));

        $this->assertSame('Updated by Super Admin', $user->fresh()->name);
        $this->assertTrue($user->fresh()->hasRole('Customer'));

        $this->delete(route('users.destroy', $user))
            ->assertRedirect(route('users.index'));
        $this->assertSoftDeleted($user);

        $this->patch(route('users.restore', $user))
            ->assertRedirect(route('users.deleted'));
        $this->assertNull($user->fresh()->deleted_at);

        $this->delete(route('users.destroy', $user));
        $this->delete(route('users.force_delete', $user))
            ->assertRedirect(route('users.deleted'));

        $this->assertDatabaseMissing('users', ['id' => $user->id]);
    }

    public function test_non_admin_roles_cannot_access_user_management_endpoints(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $user = User::factory()->create();
        $deletedUser = User::factory()->create();
        $deletedUser->delete();

        foreach (['Customer', 'Vendor Admin', 'Proffessional Judger'] as $roleName) {
            $operator = User::factory()->create();
            $operator->assignRole($roleName);

            $this->actingAs($operator)
                ->get(route('users.index'))
                ->assertForbidden();

            $this->get(route('users.create'))->assertForbidden();
            $this->get(route('users.deleted'))->assertForbidden();
            $this->get(route('users.show', $user))->assertForbidden();
            $this->get(route('users.edit', $user))->assertForbidden();
            $this->post(route('users.store'), $this->userData())->assertForbidden();
            $this->put(route('users.update', $user), $this->userData([
                'email' => $user->email,
            ]))->assertForbidden();
            $this->delete(route('users.destroy', $user))->assertForbidden();
            $this->patch(route('users.restore', $deletedUser))->assertForbidden();
            $this->delete(route('users.force_delete', $deletedUser))->assertForbidden();
        }

        $this->assertDatabaseHas('users', ['id' => $user->id]);
        $this->assertSoftDeleted($deletedUser);
        $this->assertDatabaseMissing('users', ['email' => 'new.user@example.com']);
    }

    /**
     * @param  array<string, string>  $overrides
     * @return array<string, string>
     */
    private function userData(array $overrides = []): array
    {
        return array_merge([
            'name' => 'New User',
            'email' => 'new.user@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ], $overrides);
    }

    private function userWithPermissions(string ...$permissions): User
    {
        $user = User::factory()->create();

        foreach ($permissions as $permission) {
            $user->givePermissionTo(Permission::create([
                'name' => $permission,
                'guard_name' => 'web',
            ]));
        }

        return $user;
    }
}
