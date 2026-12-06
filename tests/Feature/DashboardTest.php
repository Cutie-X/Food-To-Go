<?php

namespace Tests\Feature;

use App\Models\FoodItem;
use App\Models\User;
use App\Models\Vendor;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $this->seed(RolePermissionSeeder::class);

        $user = User::factory()->create();
        $user->givePermissionTo('dashboard.view');

        $this->actingAs($user);

        $response = $this->get(route('dashboard'));

        $response->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->has('analytics.metrics')
                ->has('analytics.category_distribution')
                ->has('analytics.rating_breakdown')
                ->has('analytics.top_vendors')
            );
    }

    public function test_users_without_dashboard_permission_are_forbidden()
    {
        $this->seed(RolePermissionSeeder::class);

        $user = User::factory()->create();
        // User has NO permissions

        $this->actingAs($user);

        $response = $this->get(route('dashboard'));

        $response->assertForbidden();
    }

    public function test_customers_only_have_access_to_customer_features()
    {
        $this->seed(RolePermissionSeeder::class);

        $customer = User::factory()->create();
        $customer->assignRole('Customer');

        $this->actingAs($customer);

        // Can access dashboard & explore
        $this->get(route('dashboard'))->assertOk();
        $this->get(route('catalog.vendors.index'))->assertOk();
        $this->get(route('catalog.food.index'))->assertOk();

        // FORBIDDEN from administration routes
        $this->get(route('users.index'))->assertForbidden();
        $this->get(route('vendors.index'))->assertForbidden();
        $this->get(route('food-items.index'))->assertForbidden();
        $this->get(route('roles.index'))->assertForbidden();
        $this->get(route('permissions.index'))->assertForbidden();
        $this->get(route('database-maintenance.index'))->assertForbidden();
    }

    public function test_vendor_admin_has_vendor_scoped_analytics()
    {
        $this->seed(RolePermissionSeeder::class);

        $vendorAdmin = User::factory()->create();
        $vendorAdmin->assignRole('Vendor Admin');

        $vendor = Vendor::create([
            'user_id' => $vendorAdmin->id,
            'name' => 'Campus Grille',
            'location' => 'Building B Food Court',
            'is_active' => true,
        ]);

        FoodItem::create([
            'vendor_id' => $vendor->id,
            'name' => 'Chicken Inasal Rice',
            'category' => 'Rice Meals',
            'price' => 120.00,
            'is_available' => true,
        ]);

        $this->actingAs($vendorAdmin);

        $this->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('analytics.metrics.scope', 'vendor')
                ->where('analytics.metrics.vendor_name', 'Campus Grille')
                ->where('analytics.metrics.total_menu_items', 1)
            );

        // Can manage food items
        $this->get(route('food-items.index'))->assertOk();

        // CANNOT manage roles or permissions or system maintenance
        $this->get(route('roles.index'))->assertForbidden();
        $this->get(route('permissions.index'))->assertForbidden();
        $this->get(route('database-maintenance.index'))->assertForbidden();
    }
}
