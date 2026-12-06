<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Vendor;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use RuntimeException;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class VendorManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);
        $this->vendorAdministratorEligibilityPermission();
    }

    public function test_user_with_legacy_vendor_admin_value_is_not_eligible_without_spatie_permission(): void
    {
        $manager = $this->userWithPermissions(
            'vendors.view',
            'vendors.create',
            'vendors.assign_admin',
        );

        $candidate = User::factory()->create([
            'role' => 'vendor_admin',
        ]);

        $this->actingAs($manager)
            ->from(route('vendors.create'))
            ->post(route('vendors.store'), $this->vendorData($candidate))
            ->assertSessionHasErrors('user_id');

        $this->assertDatabaseMissing('vendors', [
            'user_id' => $candidate->id,
        ]);
    }

    public function test_role_permission_seeder_grants_vendor_administrator_eligibility_to_vendor_admin_role(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $vendorAdmin = Role::findByName('Vendor Admin', 'web');

        $this->assertTrue(
            $vendorAdmin->hasPermissionTo(
                'vendors.manage_assigned_vendor',
            ),
        );
    }

    public function test_user_with_vendor_administrator_eligibility_permission_can_be_assigned_to_a_vendor(): void
    {
        $manager = $this->userWithPermissions(
            'vendors.view',
            'vendors.create',
            'vendors.assign_admin',
        );

        $candidate = User::factory()->create();

        $candidate->givePermissionTo(
            $this->vendorAdministratorEligibilityPermission(),
        );

        $this->actingAs($manager)
            ->post(route('vendors.store'), $this->vendorData($candidate))
            ->assertRedirect(route('vendors.index'));

        $this->assertModelExists(
            Vendor::query()
                ->where('user_id', $candidate->id)
                ->firstOrFail(),
        );
    }

    public function test_dynamically_created_role_can_make_a_user_eligible_to_administer_a_vendor(): void
    {
        $manager = $this->userWithPermissions(
            'vendors.view',
            'vendors.create',
            'vendors.assign_admin',
        );

        $role = Role::create([
            'name' => 'Regional Operator',
            'guard_name' => 'web',
        ]);

        $role->givePermissionTo(
            $this->vendorAdministratorEligibilityPermission(),
        );
        $role->givePermissionTo(
            Permission::firstOrCreate([
                'name' => 'vendors.assign_admin',
                'guard_name' => 'web',
            ]),
        );

        $candidate = User::factory()->create();

        $candidate->assignRole($role);

        $this->actingAs($manager)
            ->post(route('vendors.store'), $this->vendorData($candidate))
            ->assertRedirect(route('vendors.index'));

        $this->assertModelExists(
            Vendor::query()
                ->where('user_id', $candidate->id)
                ->firstOrFail(),
        );
    }

    public function test_vendor_update_rejects_an_ineligible_administrator(): void
    {
        $manager = $this->userWithPermissions(
            'vendors.view',
            'vendors.edit',
            'vendors.assign_admin',
        );

        $eligibleUser = User::factory()->create();

        $eligibleUser->givePermissionTo(
            $this->vendorAdministratorEligibilityPermission(),
        );

        $vendor = Vendor::create(
            $this->vendorData($eligibleUser),
        );

        $ineligibleUser = User::factory()->create([
            'role' => 'vendor_admin',
        ]);

        $this->actingAs($manager)
            ->from(route('vendors.edit', $vendor))
            ->put(
                route('vendors.update', $vendor),
                $this->vendorData($ineligibleUser),
            )
            ->assertSessionHasErrors('user_id');

        $vendor->refresh();

        $this->assertSame(
            $eligibleUser->id,
            $vendor->user_id,
        );
    }

    public function test_vendor_administrator_can_only_list_and_manage_their_assigned_vendor(): void
    {
        $administrator = $this->vendorAdministrator();
        $otherAdministrator = User::factory()->create();
        $ownVendor = Vendor::create($this->vendorData($administrator));
        $otherVendor = Vendor::create($this->vendorData($otherAdministrator));

        $this->actingAs($administrator)
            ->get(route('vendors.index'))
            ->assertRedirect(route('vendors.edit', $ownVendor));

        $this->get(route('vendors.show', $ownVendor))->assertOk();
        $this->get(route('vendors.edit', $ownVendor))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('vendors/edit')
                ->where('isManagingOwnVendor', true));

        $this->put(route('vendors.update', $ownVendor), [
            'name' => 'Updated Own Stall',
            'location' => 'Updated Location',
            'description' => 'Updated description',
            'is_active' => true,
        ])->assertRedirect(route('vendors.index'));

        $this->assertSame('Updated Own Stall', $ownVendor->fresh()->name);

        $this->get(route('vendors.show', $otherVendor))->assertForbidden();
        $this->get(route('vendors.edit', $otherVendor))->assertForbidden();

        $this->put(route('vendors.update', $otherVendor), [
            'user_id' => $administrator->id,
            'name' => 'Hijacked Stall',
            'location' => 'Hijacked Location',
            'description' => 'Crafted ownership change',
            'is_active' => false,
        ])->assertForbidden();

        $this->assertSame('Sample Vendor', $otherVendor->fresh()->name);
        $this->assertSame($otherAdministrator->id, $otherVendor->fresh()->user_id);
    }

    public function test_vendor_administrator_without_an_assigned_vendor_stays_on_the_empty_state(): void
    {
        $administrator = $this->vendorAdministrator();

        $this->actingAs($administrator)
            ->get(route('vendors.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('vendors/index')
                ->where('isManagingOwnVendor', true)
                ->where('vendors.total', 0));
    }

    public function test_vendor_administrator_cannot_delete_or_restore_another_administrators_vendor(): void
    {
        $administrator = $this->vendorAdministrator();
        $administrator->givePermissionTo([
            'vendors.delete',
            'vendors.restore',
            'vendors.force_delete',
            'vendors.view_deleted',
        ]);

        $otherAdministrator = User::factory()->create();
        $ownVendor = Vendor::create($this->vendorData($administrator));
        $otherVendor = Vendor::create($this->vendorData($otherAdministrator));
        $otherDeletedVendor = Vendor::create($this->vendorData(User::factory()->create()));
        $otherDeletedVendor->delete();

        $this->actingAs($administrator)
            ->delete(route('vendors.destroy', $otherVendor))
            ->assertForbidden();
        $this->assertNotSoftDeleted($otherVendor);

        $this->patch(route('vendors.restore', $otherDeletedVendor))->assertNotFound();
        $this->assertSoftDeleted($otherDeletedVendor);

        $this->delete(route('vendors.force_delete', $otherDeletedVendor))->assertNotFound();
        $this->assertSoftDeleted($otherDeletedVendor);

        $this->delete(route('vendors.destroy', $ownVendor))->assertRedirect(route('vendors.index'));
        $this->assertSoftDeleted($ownVendor);

        $this->get(route('vendors.deleted'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('vendors.total', 1)
                ->where('vendors.data.0.id', $ownVendor->id));

        $this->patch(route('vendors.restore', $ownVendor))->assertRedirect(route('vendors.deleted'));
        $this->assertNotSoftDeleted($ownVendor);
    }

    public function test_super_admin_can_access_and_manage_vendors_owned_by_other_users(): void
    {
        $superAdmin = User::factory()->create();
        $superAdmin->assignRole(Role::findByName('Super Admin', 'web'));

        $owner = User::factory()->create();
        $owner->givePermissionTo($this->vendorAdministratorEligibilityPermission());
        $vendor = Vendor::create($this->vendorData($owner));

        $this->actingAs($superAdmin)
            ->get(route('vendors.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('vendors/index')
                ->where('isManagingOwnVendor', false)
                ->where('stats.total', 1)
                ->where('vendors.data.0.id', $vendor->id));

        $this->get(route('vendors.show', $vendor))->assertOk();
        $this->get(route('vendors.edit', $vendor))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('vendors/edit')
                ->where('isManagingOwnVendor', false));

        $this->put(route('vendors.update', $vendor), [
            'user_id' => $owner->id,
            'name' => 'Admin Updated Vendor',
            'location' => 'Admin Location',
            'description' => 'Updated by Super Admin',
            'is_active' => true,
        ])->assertRedirect(route('vendors.index'));

        $this->assertSame('Admin Updated Vendor', $vendor->fresh()->name);

        $this->delete(route('vendors.destroy', $vendor))->assertRedirect(route('vendors.index'));
        $this->assertSoftDeleted($vendor);
    }

    public function test_vendor_image_is_preserved_when_the_vendor_update_fails(): void
    {
        Storage::fake('public');

        $administrator = $this->vendorAdministrator();
        $vendor = Vendor::create($this->vendorData($administrator));
        Storage::disk('public')->put('vendors/original.jpg', 'original-image');
        $vendor->update(['image' => 'vendors/original.jpg']);

        Vendor::updating(function (Vendor $updatingVendor) use ($vendor): void {
            if ($updatingVendor->is($vendor)) {
                throw new RuntimeException('Simulated vendor update failure.');
            }
        });

        $this->actingAs($administrator)
            ->from(route('vendors.edit', $vendor))
            ->put(route('vendors.update', $vendor), [
                'name' => 'Sample Vendor',
                'location' => 'Sample Location',
                'description' => 'Sample description',
                'is_active' => true,
                'image' => UploadedFile::fake()->image('replacement.jpg'),
            ])
            ->assertRedirect(route('vendors.edit', $vendor))
            ->assertSessionHas('error');

        $this->assertSame('vendors/original.jpg', $vendor->fresh()->image);
        Storage::disk('public')->assertExists('vendors/original.jpg');
        $this->assertSame(
            ['vendors/original.jpg'],
            Storage::disk('public')->allFiles('vendors'),
        );
    }

    public function test_vendor_image_is_replaced_and_old_file_removed_after_successful_update(): void
    {
        Storage::fake('public');

        $administrator = $this->vendorAdministrator();
        $vendor = Vendor::create($this->vendorData($administrator));
        Storage::disk('public')->put('vendors/original.jpg', 'original-image');
        $vendor->update(['image' => 'vendors/original.jpg']);

        $this->actingAs($administrator)
            ->put(route('vendors.update', $vendor), [
                'name' => 'Sample Vendor',
                'location' => 'Sample Location',
                'description' => 'Sample description',
                'is_active' => true,
                'image' => UploadedFile::fake()->image('replacement.jpg'),
            ])
            ->assertRedirect(route('vendors.index'));

        $replacementPath = $vendor->fresh()->image;
        $this->assertNotSame('vendors/original.jpg', $replacementPath);
        Storage::disk('public')->assertMissing('vendors/original.jpg');
        Storage::disk('public')->assertExists($replacementPath);
    }

    public function test_customer_without_vendor_permissions_cannot_access_vendor_management(): void
    {
        $customer = User::factory()->create();

        $this->actingAs($customer)
            ->get(route('vendors.index'))
            ->assertForbidden();
    }

    private function vendorAdministratorEligibilityPermission(): Permission
    {
        return Permission::firstOrCreate([
            'name' => 'vendors.manage_assigned_vendor',
            'guard_name' => 'web',
        ]);
    }

    /** @return array<string, bool|int|string> */
    private function vendorData(User $user): array
    {
        return [
            'user_id' => $user->id,
            'name' => 'Sample Vendor',
            'location' => 'Sample Location',
            'description' => 'Sample description',
            'is_active' => true,
        ];
    }

    private function userWithPermissions(string ...$permissions): User
    {
        $user = User::factory()->create();

        foreach ($permissions as $permission) {
            $user->givePermissionTo(
                Permission::firstOrCreate([
                    'name' => $permission,
                    'guard_name' => 'web',
                ]),
            );
        }

        return $user;
    }

    private function vendorAdministrator(): User
    {
        $administrator = User::factory()->create();
        $administrator->assignRole(Role::findByName('Vendor Admin', 'web'));

        return $administrator;
    }
}
