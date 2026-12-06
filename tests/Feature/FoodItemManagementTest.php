<?php

namespace Tests\Feature;

use App\Models\FoodItem;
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

class FoodItemManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_with_restore_permission_can_restore_a_deleted_food_item(): void
    {
        $user = User::factory()->create();
        $user->givePermissionTo(Permission::create([
            'name' => 'food.restore',
            'guard_name' => 'web',
        ]));
        $vendor = Vendor::create([
            'name' => 'Campus Cafe',
            'location' => 'Main Building',
        ]);
        $foodItem = FoodItem::create([
            'vendor_id' => $vendor->id,
            'name' => 'Pancit',
            'price' => 85,
        ]);
        $foodItem->delete();

        $this->actingAs($user)
            ->patch(route('food-items.restore', $foodItem))
            ->assertRedirect(route('food-items.deleted'));

        $this->assertNotSoftDeleted('food_items', ['id' => $foodItem->id]);
    }

    public function test_vendor_administrator_can_manage_only_food_items_for_their_assigned_vendor(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $administrator = User::factory()->create();
        $administrator->assignRole(Role::findByName('Vendor Admin', 'web'));
        $ownVendor = Vendor::create([
            'user_id' => $administrator->id,
            'name' => 'Assigned Stall',
            'location' => 'Main Campus',
        ]);
        $otherVendor = Vendor::create([
            'user_id' => User::factory()->create()->id,
            'name' => 'Other Stall',
            'location' => 'Main Campus',
        ]);
        $ownFoodItem = FoodItem::create([
            'vendor_id' => $ownVendor->id,
            'name' => 'Own Pancit',
            'price' => 85,
        ]);
        $otherFoodItem = FoodItem::create([
            'vendor_id' => $otherVendor->id,
            'name' => 'Other Pancit',
            'price' => 90,
        ]);

        $this->actingAs($administrator)
            ->get(route('food-items.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('foodItems.total', 1)
                ->where('foodItems.data.0.id', $ownFoodItem->id));

        $this->get(route('food-items.show', $ownFoodItem))->assertOk();
        $this->get(route('food-items.show', $otherFoodItem))->assertForbidden();
        $this->put(route('food-items.update', $otherFoodItem), [
            'vendor_id' => $ownVendor->id,
            'name' => 'Attempted change',
            'price' => 90,
        ])->assertForbidden();

        $this->assertSame('Other Pancit', $otherFoodItem->fresh()->name);
    }

    public function test_unassigned_vendor_administrator_cannot_manage_food_items(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $administrator = User::factory()->create();
        $administrator->assignRole(Role::findByName('Vendor Admin', 'web'));
        $otherVendor = Vendor::create([
            'name' => 'Other Stall',
            'location' => 'Main Campus',
        ]);
        $foodItem = FoodItem::create([
            'vendor_id' => $otherVendor->id,
            'name' => 'Other Pancit',
            'price' => 90,
        ]);

        $this->actingAs($administrator)
            ->get(route('food-items.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('foodItems.total', 0)
                ->where('filterData.vendors', [])
                ->where('filterData.categories', []));

        $this->get(route('food-items.show', $foodItem))->assertForbidden();
        $this->post(route('food-items.store'), [
            'vendor_id' => $otherVendor->id,
            'name' => 'Unauthorized Item',
            'price' => 50,
        ])->assertForbidden();
    }

    public function test_vendor_administrator_can_create_a_food_item_with_an_image(): void
    {
        $this->seed(RolePermissionSeeder::class);
        Storage::fake('public');

        $administrator = User::factory()->create();
        $administrator->assignRole(Role::findByName('Vendor Admin', 'web'));
        $vendor = Vendor::create([
            'user_id' => $administrator->id,
            'name' => 'Assigned Stall',
            'location' => 'Main Campus',
        ]);

        $this->actingAs($administrator)
            ->post(route('food-items.store'), [
                'vendor_id' => $vendor->id,
                'name' => 'Chicken Bowl',
                'category' => 'Meals',
                'price' => 95,
                'description' => 'Grilled chicken and rice.',
                'image' => UploadedFile::fake()->image('chicken-bowl.jpg'),
                'is_available' => true,
            ])
            ->assertRedirect(route('food-items.index'));

        $foodItem = FoodItem::query()
            ->where('vendor_id', $vendor->id)
            ->where('name', 'Chicken Bowl')
            ->firstOrFail();

        $this->assertNotEmpty($foodItem->image);
        Storage::disk('public')->assertExists($foodItem->image);
    }

    public function test_super_admin_can_create_food_for_a_selected_stall_and_return_to_its_details(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $superAdmin = User::factory()->create();
        $superAdmin->assignRole('Super Admin');
        $vendor = Vendor::create([
            'name' => 'Selected Stall',
            'location' => 'Main Campus',
            'is_active' => true,
        ]);

        $this->actingAs($superAdmin)
            ->get(route('food-items.create', ['vendor_id' => $vendor->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('food-items/create')
                ->where('selectedVendorId', $vendor->id)
                ->where('vendors.0.id', $vendor->id));

        $this->post(route('food-items.store'), [
            'vendor_id' => $vendor->id,
            'name' => 'New Pancit',
            'price' => 85,
            'return_to_vendor' => true,
        ])->assertRedirect(route('catalog.vendors.show', $vendor));

        $this->assertDatabaseHas('food_items', [
            'vendor_id' => $vendor->id,
            'name' => 'New Pancit',
        ]);
    }

    public function test_vendor_administrator_cannot_prefill_food_creation_for_another_stall(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $administrator = User::factory()->create();
        $administrator->assignRole('Vendor Admin');
        $assignedVendor = Vendor::create([
            'user_id' => $administrator->id,
            'name' => 'Assigned Stall',
            'location' => 'Main Campus',
        ]);
        $otherVendor = Vendor::create([
            'name' => 'Other Stall',
            'location' => 'Main Campus',
        ]);

        $this->actingAs($administrator)
            ->get(route('food-items.create', ['vendor_id' => $assignedVendor->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('selectedVendorId', $assignedVendor->id));

        $this->get(route('food-items.create', ['vendor_id' => $otherVendor->id]))
            ->assertForbidden();
    }

    public function test_food_item_edit_page_includes_the_current_image_url(): void
    {
        $this->seed(RolePermissionSeeder::class);
        Storage::fake('public');

        $administrator = User::factory()->create();
        $administrator->assignRole(Role::findByName('Vendor Admin', 'web'));
        $vendor = Vendor::create([
            'user_id' => $administrator->id,
            'name' => 'Assigned Stall',
            'location' => 'Main Campus',
        ]);
        Storage::disk('public')->put('food-items/pancit.jpg', 'image-content');
        $foodItem = FoodItem::create([
            'vendor_id' => $vendor->id,
            'name' => 'Pancit',
            'price' => 85,
            'image' => 'food-items/pancit.jpg',
        ]);

        $this->actingAs($administrator)
            ->get(route('food-items.edit', $foodItem))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('food-items/edit')
                ->where(
                    'imageUrl',
                    Storage::disk('public')->url('food-items/pancit.jpg'),
                ));
    }

    public function test_updating_food_item_without_a_new_image_preserves_existing_image(): void
    {
        $this->seed(RolePermissionSeeder::class);
        Storage::fake('public');

        $administrator = User::factory()->create();
        $administrator->assignRole(Role::findByName('Vendor Admin', 'web'));
        $vendor = Vendor::create([
            'user_id' => $administrator->id,
            'name' => 'Assigned Stall',
            'location' => 'Main Campus',
        ]);
        Storage::disk('public')->put('food-items/original.jpg', 'original-image');
        $foodItem = FoodItem::create([
            'vendor_id' => $vendor->id,
            'name' => 'Pancit',
            'price' => 85,
            'image' => 'food-items/original.jpg',
        ]);

        $this->actingAs($administrator)
            ->post(route('food-items.update', $foodItem), [
                '_method' => 'PUT',
                'vendor_id' => $vendor->id,
                'name' => 'Pancit Special',
                'price' => 95,
            ])
            ->assertRedirect(route('food-items.index'));

        $this->assertSame('food-items/original.jpg', $foodItem->fresh()->image);
        Storage::disk('public')->assertExists('food-items/original.jpg');
    }

    public function test_food_image_is_preserved_when_the_food_item_update_fails(): void
    {
        $this->seed(RolePermissionSeeder::class);
        Storage::fake('public');

        $administrator = User::factory()->create();
        $administrator->assignRole(Role::findByName('Vendor Admin', 'web'));
        $vendor = Vendor::create([
            'user_id' => $administrator->id,
            'name' => 'Assigned Stall',
            'location' => 'Main Campus',
        ]);
        $foodItem = FoodItem::create([
            'vendor_id' => $vendor->id,
            'name' => 'Pancit',
            'price' => 85,
        ]);
        Storage::disk('public')->put('food-items/original.jpg', 'original-image');
        $foodItem->update(['image' => 'food-items/original.jpg']);

        FoodItem::updating(function (FoodItem $updatingFoodItem) use ($foodItem): void {
            if ($updatingFoodItem->is($foodItem)) {
                throw new RuntimeException('Simulated food item update failure.');
            }
        });

        $this->actingAs($administrator)
            ->from(route('food-items.edit', $foodItem))
            ->post(route('food-items.update', $foodItem), [
                '_method' => 'PUT',
                'vendor_id' => $vendor->id,
                'name' => 'Pancit',
                'price' => 85,
                'image' => UploadedFile::fake()->image('replacement.jpg'),
            ])
            ->assertRedirect(route('food-items.edit', $foodItem))
            ->assertSessionHas('error');

        $this->assertSame('food-items/original.jpg', $foodItem->fresh()->image);
        Storage::disk('public')->assertExists('food-items/original.jpg');
        $this->assertSame(
            ['food-items/original.jpg'],
            Storage::disk('public')->allFiles('food-items'),
        );
    }

    public function test_food_image_is_replaced_and_old_file_removed_after_successful_update(): void
    {
        $this->seed(RolePermissionSeeder::class);
        Storage::fake('public');

        $administrator = User::factory()->create();
        $administrator->assignRole(Role::findByName('Vendor Admin', 'web'));
        $vendor = Vendor::create([
            'user_id' => $administrator->id,
            'name' => 'Assigned Stall',
            'location' => 'Main Campus',
        ]);
        $foodItem = FoodItem::create([
            'vendor_id' => $vendor->id,
            'name' => 'Pancit',
            'price' => 85,
        ]);
        Storage::disk('public')->put('food-items/original.jpg', 'original-image');
        $foodItem->update(['image' => 'food-items/original.jpg']);

        $this->actingAs($administrator)
            ->post(route('food-items.update', $foodItem), [
                '_method' => 'PUT',
                'vendor_id' => $vendor->id,
                'name' => 'Pancit',
                'price' => 85,
                'image' => UploadedFile::fake()->image('replacement.jpg'),
            ])
            ->assertRedirect(route('food-items.index'));

        $replacementPath = $foodItem->fresh()->image;
        $this->assertNotSame('food-items/original.jpg', $replacementPath);
        Storage::disk('public')->assertMissing('food-items/original.jpg');
        Storage::disk('public')->assertExists($replacementPath);
    }
}
