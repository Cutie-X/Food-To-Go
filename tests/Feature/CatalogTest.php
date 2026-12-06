<?php

namespace Tests\Feature;

use App\Models\FoodItem;
use App\Models\Review;
use App\Models\User;
use App\Models\Vendor;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_landing_page_remains_public(): void
    {
        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('welcome'));
    }

    public function test_guests_must_authenticate_before_browsing_vendors_or_food(): void
    {
        $vendor = $this->vendor('Active Cafe');
        $foodItem = $this->foodItem($vendor, 'Pancit', 85, true);

        $this->get(route('catalog.vendors.index'))
            ->assertRedirect(route('login'));
        $this->get(route('catalog.vendors.show', $vendor))
            ->assertRedirect(route('login'));
        $this->get(route('catalog.food.index'))
            ->assertRedirect(route('login'));
        $this->get(route('catalog.food.show', $foodItem))
            ->assertRedirect(route('login'));
    }

    public function test_authenticated_customers_can_browse_only_active_vendors_and_available_food(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $customer = User::factory()->create();
        $customer->assignRole('Customer');

        $activeVendor = $this->vendor('Active Cafe', true);
        $inactiveVendor = $this->vendor('Closed Cafe', false);
        $availableFood = $this->foodItem($activeVendor, 'Pancit', 85, true);
        $this->foodItem($activeVendor, 'Sold Out', 55, false);
        $this->foodItem($inactiveVendor, 'Hidden Meal', 75, true);

        $this->actingAs($customer)
            ->get(route('catalog.vendors.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('catalog/vendors')
                ->where('vendors.total', 1)
                ->where('vendors.data.0.id', $activeVendor->id));

        $this->get(route('catalog.food.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('catalog/food')
                ->where('foodItems.total', 1)
                ->where('foodItems.data.0.id', $availableFood->id));
    }

    public function test_customer_can_open_vendor_details_with_available_food_and_reviews(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $customer = User::factory()->create();
        $customer->assignRole('Customer');

        $vendor = $this->vendor('Active Cafe');
        $availableFood = $this->foodItem($vendor, 'Pancit', 85, true);
        $this->foodItem($vendor, 'Sold Out', 55, false);
        Review::create([
            'user_id' => $customer->id,
            'vendor_id' => $vendor->id,
            'rating' => 5,
            'comment' => 'Fresh and delicious.',
        ]);

        $this->actingAs($customer)
            ->get(route('catalog.vendors.show', $vendor))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('catalog/vendor')
                ->where('vendor.id', $vendor->id)
                ->where('vendor.food_items.0.id', $availableFood->id)
                ->where('vendor.food_items.0.name', 'Pancit')
                ->has('vendor.food_items', 1)
                ->where('vendor.reviews_count', 1)
                ->where('vendor.reviews.0.rating', 5)
                ->where('vendor.reviews.0.comment', 'Fresh and delicious.')
                ->where('vendor.reviews.0.user.name', $customer->name));
    }

    public function test_super_admin_can_manage_food_and_review_from_vendor_details(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $superAdmin = User::factory()->create();
        $superAdmin->assignRole('Super Admin');
        $vendor = $this->vendor('Admin Stall');

        $this->actingAs($superAdmin)
            ->get(route('catalog.vendors.show', $vendor))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('canManageFood', true)
                ->where('canReview', true));
    }

    public function test_vendor_administrator_can_manage_food_only_for_their_assigned_stall(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $administrator = User::factory()->create();
        $administrator->assignRole('Vendor Admin');
        $assignedVendor = Vendor::create([
            'user_id' => $administrator->id,
            'name' => 'Assigned Stall',
            'location' => 'Main Campus',
            'is_active' => true,
        ]);
        $otherVendor = $this->vendor('Other Stall');

        $this->actingAs($administrator)
            ->get(route('catalog.vendors.show', $assignedVendor))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('canManageFood', true));

        $this->get(route('catalog.vendors.show', $otherVendor))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('canManageFood', false));
    }

    public function test_customer_can_open_food_item_details_with_reviews(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $customer = User::factory()->create();
        $customer->assignRole('Customer');

        $vendor = $this->vendor('Active Cafe');
        $foodItem = $this->foodItem($vendor, 'Pancit', 85, true);
        Review::create([
            'user_id' => $customer->id,
            'vendor_id' => $vendor->id,
            'food_item_id' => $foodItem->id,
            'rating' => 4,
            'comment' => 'Tasty meal.',
        ]);

        $this->actingAs($customer)
            ->get(route('catalog.food.show', $foodItem))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('catalog/food-show')
                ->where('foodItem.id', $foodItem->id)
                ->where('foodItem.name', 'Pancit')
                ->where('foodItem.vendor.id', $vendor->id)
                ->where('foodItem.reviews_count', 1)
                ->where('foodItem.reviews.0.rating', 4)
                ->where('foodItem.reviews.0.comment', 'Tasty meal.')
                ->where('foodItem.reviews.0.user.name', $customer->name));
    }

    public function test_catalog_images_use_public_copies_and_safe_fallbacks(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $customer = User::factory()->create();
        $customer->assignRole('Customer');

        $vendor = $this->vendor('Campus Cafe');
        $vendor->update([
            'image' => 'vendors/5KoJhmgedVrb99WdCoLabbjEyi5wOYMbyuxSLJX5.jpg',
        ]);
        $foodItem = $this->foodItem($vendor, 'Pancit', 85, true);
        $foodItem->update([
            'image' => 'food-items/8ZbrxEOxqqCperc21pkv8CsPeD5cFKe0YV5lW8Cp.webp',
        ]);
        $missingFood = $this->foodItem($vendor, 'Missing Meal', 70, true);
        $missingFood->update(['image' => 'food-items/missing.jpg']);
        $missingVendor = $this->vendor('No Photo Stall');
        $missingVendor->update(['image' => 'vendors/missing.jpg']);

        $this->actingAs($customer)
            ->get(route('catalog.food.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('foodItems.data.0.image_url', asset('images/food-placeholder.svg'))
                ->where('foodItems.data.1.image_url', asset('media/food-items/8ZbrxEOxqqCperc21pkv8CsPeD5cFKe0YV5lW8Cp.webp')));

        $this->get(route('catalog.food.show', $foodItem))
            ->assertInertia(fn (Assert $page) => $page
                ->where('foodItem.image_url', asset('media/food-items/8ZbrxEOxqqCperc21pkv8CsPeD5cFKe0YV5lW8Cp.webp')));

        $this->get(route('catalog.vendors.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('vendors.data.0.image_url', asset('media/vendors/5KoJhmgedVrb99WdCoLabbjEyi5wOYMbyuxSLJX5.jpg'))
                ->where('vendors.data.1.image_url', asset('images/vendor-placeholder.svg')));

        $this->get(route('catalog.vendors.show', $vendor))
            ->assertInertia(fn (Assert $page) => $page
                ->where('vendor.image_url', asset('media/vendors/5KoJhmgedVrb99WdCoLabbjEyi5wOYMbyuxSLJX5.jpg'))
                ->where('vendor.food_items.1.image_url', asset('media/food-items/8ZbrxEOxqqCperc21pkv8CsPeD5cFKe0YV5lW8Cp.webp')));
    }

    public function test_food_directory_filters_by_search_category_vendor_and_price(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $customer = User::factory()->create();
        $customer->assignRole('Customer');

        $vendor = $this->vendor('Campus Cafe');
        $otherVendor = $this->vendor('Other Stall');
        $matchingItem = $this->foodItem($vendor, 'Chicken Bowl', 90, true, 'Meals');
        $this->foodItem($vendor, 'Fruit Cup', 45, true, 'Snacks');
        $this->foodItem($otherVendor, 'Chicken Wrap', 90, true, 'Meals');

        $this->actingAs($customer)
            ->get(route('catalog.food.index', [
                'search' => 'Chicken',
                'category' => 'Meals',
                'vendor_id' => $vendor->id,
                'min_price' => 80,
                'max_price' => 100,
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('foodItems.total', 1)
                ->where('foodItems.data.0.id', $matchingItem->id));
    }

    public function test_inactive_vendors_and_unavailable_food_items_cannot_be_opened_directly(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $customer = User::factory()->create();
        $customer->assignRole('Customer');

        $activeVendor = $this->vendor('Active Cafe');
        $inactiveVendor = $this->vendor('Closed Cafe', false);
        $unavailableFood = $this->foodItem($activeVendor, 'Sold Out', 65, false);
        $this->foodItem($inactiveVendor, 'Hidden Meal', 75, true);

        $this->actingAs($customer)
            ->get(route('catalog.vendors.show', $inactiveVendor))
            ->assertNotFound();
        $this->get(route('catalog.food.show', $unavailableFood))
            ->assertNotFound();
    }

    private function vendor(string $name, bool $active = true): Vendor
    {
        return Vendor::create([
            'name' => $name,
            'location' => 'Main Campus',
            'is_active' => $active,
        ]);
    }

    private function foodItem(
        Vendor $vendor,
        string $name,
        int $price,
        bool $available,
        string $category = 'Meals',
    ): FoodItem {
        return FoodItem::create([
            'vendor_id' => $vendor->id,
            'name' => $name,
            'category' => $category,
            'price' => $price,
            'is_available' => $available,
        ]);
    }
}
