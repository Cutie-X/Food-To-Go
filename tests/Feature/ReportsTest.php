<?php

namespace Tests\Feature;

use App\Models\FoodItem;
use App\Models\Review;
use App\Models\User;
use App\Models\Vendor;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ReportsTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_can_view_and_export_system_reports(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $superAdmin = User::factory()->create();
        $superAdmin->assignRole(Role::findByName('Super Admin', 'web'));
        $vendor = Vendor::create([
            'name' => 'Campus Cafe',
            'location' => 'Main Campus',
        ]);
        FoodItem::create([
            'vendor_id' => $vendor->id,
            'name' => 'Pancit',
            'category' => 'Meals',
            'price' => 85,
            'is_available' => true,
        ]);

        $this->actingAs($superAdmin)
            ->get(route('reports.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('reports/index')
                ->where('summary.registered_users', 1)
                ->where('menuListings.0.name', 'Pancit')
                ->where('menuListings.0.vendor_name', 'Campus Cafe')
                ->where('canViewActivities', true));

        $response = $this->get(route('reports.export'));

        $response
            ->assertOk()
            ->assertDownload('food-to-go-system-report-'.now()->format('Y-m-d').'.csv');

        $this->assertStringContainsString(
            'Food to Go System Report',
            $response->streamedContent(),
        );
        $this->assertStringContainsString('Menu listings', $response->streamedContent());
        $this->assertStringContainsString('Pancit', $response->streamedContent());
    }

    public function test_successful_authenticated_admin_changes_are_logged_and_reported(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $superAdmin = User::factory()->create();
        $superAdmin->assignRole(Role::findByName('Super Admin', 'web'));

        $this->actingAs($superAdmin)
            ->post(route('users.store'), [
                'name' => 'Managed Customer',
                'email' => 'managed.customer@example.com',
                'password' => 'password',
                'password_confirmation' => 'password',
                'role' => 'Customer',
            ])
            ->assertRedirect(route('users.index'));

        $this->assertDatabaseHas('user_activities', [
            'user_id' => $superAdmin->id,
            'route_name' => 'users.store',
            'method' => 'POST',
            'status_code' => 302,
        ]);

        $this->get(route('reports.index'))
            ->assertInertia(fn ($page) => $page
                ->where('activities.0.user_name', $superAdmin->name)
                ->where('activities.0.route_name', 'users.store'));

        $csv = $this->get(route('reports.export'))->streamedContent();
        $this->assertStringContainsString('Recent user activities', $csv);
        $this->assertStringContainsString('users.store', $csv);
    }

    public function test_failed_validation_requests_are_not_recorded_as_activities(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $superAdmin = User::factory()->create();
        $superAdmin->assignRole(Role::findByName('Super Admin', 'web'));

        $this->actingAs($superAdmin)
            ->from(route('users.create'))
            ->post(route('users.store'), [
                'name' => '',
                'email' => 'not-an-email',
                'password' => 'short',
                'password_confirmation' => 'different',
                'role' => 'Customer',
            ])
            ->assertSessionHasErrors(['name', 'email', 'password']);

        $this->assertDatabaseCount('user_activities', 0);
    }

    public function test_customers_cannot_access_system_reports(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $customer = User::factory()->create();
        $customer->assignRole(Role::findByName('Customer', 'web'));

        $this->actingAs($customer)
            ->get(route('reports.index'))
            ->assertForbidden();

        $this->get(route('reports.export'))->assertForbidden();
    }

    public function test_vendor_admin_can_only_view_and_export_their_assigned_vendor_report(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $administrator = User::factory()->create();
        $administrator->assignRole(Role::findByName('Vendor Admin', 'web'));
        $vendor = Vendor::create([
            'user_id' => $administrator->id,
            'name' => 'Assigned Stall',
            'location' => 'Main Campus',
        ]);
        $otherVendor = Vendor::create([
            'name' => 'Private Other Stall',
            'location' => 'Main Campus',
        ]);
        FoodItem::create([
            'vendor_id' => $vendor->id,
            'name' => 'Own Meal',
            'price' => 50,
            'is_available' => true,
        ]);
        FoodItem::create([
            'vendor_id' => $otherVendor->id,
            'name' => 'Other Meal',
            'price' => 90,
        ]);
        Review::create([
            'user_id' => User::factory()->create()->id,
            'vendor_id' => $vendor->id,
            'rating' => 4,
        ]);
        Review::create([
            'user_id' => User::factory()->create()->id,
            'vendor_id' => $otherVendor->id,
            'rating' => 1,
        ]);

        $this->actingAs($administrator)
            ->get(route('reports.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('reports/index')
                ->where('scope', 'vendor')
                ->where('summary.menu_items', 1)
                ->where('summary.available_menu_items', 1)
                ->where('summary.reviews', 1)
                ->where('summary.average_rating', 4)
                ->where('topVendors.0.name', 'Assigned Stall')
                ->where('topVendors.0.reviews_count', 1)
                ->where('menuListings.0.name', 'Own Meal')
                ->where('canViewActivities', false));

        $response = $this->get(route('reports.export'));
        $response
            ->assertOk()
            ->assertDownload('food-to-go-vendor-report-'.now()->format('Y-m-d').'.csv');

        $csv = $response->streamedContent();
        $this->assertStringContainsString('Assigned Stall', $csv);
        $this->assertStringNotContainsString('Private Other Stall', $csv);
        $this->assertStringContainsString('Own Meal', $csv);
        $this->assertStringNotContainsString('Other Meal', $csv);
        $this->assertStringNotContainsString('Registered users', $csv);
        $this->assertStringNotContainsString('Recent user activities', $csv);
    }

    public function test_vendor_admin_without_an_assigned_vendor_cannot_access_vendor_reports(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $administrator = User::factory()->create();
        $administrator->assignRole(Role::findByName('Vendor Admin', 'web'));

        $this->actingAs($administrator)
            ->get(route('reports.index'))
            ->assertForbidden();

        $this->get(route('reports.export'))->assertForbidden();
    }
}
