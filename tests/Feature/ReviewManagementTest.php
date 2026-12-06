<?php

namespace Tests\Feature;

use App\Models\FoodItem;
use App\Models\Review;
use App\Models\User;
use App\Models\Vendor;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ReviewManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);
    }

    public function test_customer_can_submit_edit_and_delete_a_food_review(): void
    {
        $customer = User::factory()->create();
        $customer->assignRole(Role::findByName('Customer', 'web'));
        $vendor = $this->vendorFor(User::factory()->create());
        $foodItem = FoodItem::create([
            'vendor_id' => $vendor->id,
            'name' => 'Pancit',
            'price' => 85,
        ]);

        $this->actingAs($customer)
            ->post(route('reviews.store'), [
                'food_item_id' => $foodItem->id,
                'rating' => 5,
                'comment' => 'Fresh and tasty.',
            ])
            ->assertRedirect();

        $review = Review::query()->where('user_id', $customer->id)->firstOrFail();
        $this->assertSame($vendor->id, $review->vendor_id);
        $this->assertSame($foodItem->id, $review->food_item_id);

        $this->put(route('reviews.update', $review), [
            'rating' => 4,
            'comment' => 'Updated feedback.',
        ])->assertRedirect();

        $this->assertSame(4, $review->fresh()->rating);
        $this->assertSame('Updated feedback.', $review->fresh()->comment);

        $this->delete(route('reviews.destroy', $review))->assertRedirect();
        $this->assertSoftDeleted($review);
    }

    public function test_customer_cannot_submit_a_review_for_a_food_item_from_another_vendor(): void
    {
        $customer = User::factory()->create();
        $customer->assignRole(Role::findByName('Customer', 'web'));
        $vendor = $this->vendorFor(User::factory()->create());
        $otherVendor = $this->vendorFor(User::factory()->create());
        $foodItem = FoodItem::create([
            'vendor_id' => $vendor->id,
            'name' => 'Pancit',
            'price' => 85,
        ]);

        $this->actingAs($customer)
            ->post(route('reviews.store'), [
                'vendor_id' => $otherVendor->id,
                'food_item_id' => $foodItem->id,
                'rating' => 5,
                'comment' => 'Incorrect vendor association.',
            ])
            ->assertSessionHasErrors('vendor_id');

        $this->assertDatabaseCount('reviews', 0);
    }

    public function test_customer_cannot_edit_or_delete_another_customers_review(): void
    {
        $customer = User::factory()->create();
        $customer->assignRole(Role::findByName('Customer', 'web'));
        $otherCustomer = User::factory()->create();
        $vendor = $this->vendorFor(User::factory()->create());
        $review = Review::create([
            'user_id' => $otherCustomer->id,
            'vendor_id' => $vendor->id,
            'rating' => 2,
            'comment' => 'Original review.',
        ]);

        $this->actingAs($customer)
            ->put(route('reviews.update', $review), [
                'rating' => 5,
                'comment' => 'Manipulated review.',
            ])
            ->assertForbidden();

        $this->delete(route('reviews.destroy', $review))->assertForbidden();
        $this->assertSame('Original review.', $review->fresh()->comment);
    }

    public function test_moderator_can_filter_reviews_by_vendor_and_see_the_reviewers_name(): void
    {
        $moderator = User::factory()->create();
        $moderator->assignRole('Super Admin');
        $vendor = $this->vendorFor(User::factory()->create());
        $otherVendor = $this->vendorFor(User::factory()->create());
        $reviewer = User::factory()->create(['name' => 'Taylor Reviewer']);
        $review = Review::create([
            'user_id' => $reviewer->id,
            'vendor_id' => $vendor->id,
            'rating' => 5,
            'comment' => 'Great food.',
        ]);
        Review::create([
            'user_id' => User::factory()->create()->id,
            'vendor_id' => $otherVendor->id,
            'rating' => 3,
            'comment' => 'Another stall review.',
        ]);

        $this->actingAs($moderator)
            ->get(route('reviews.index', ['vendor_id' => $vendor->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('reviews/index')
                ->where('reviews.total', 1)
                ->where('reviews.data.0.id', $review->id)
                ->where('reviews.data.0.user.name', 'Taylor Reviewer')
                ->where('filters.vendor_id', $vendor->id)
                ->has('vendors', 2));
    }

    public function test_moderator_can_see_the_name_of_a_soft_deleted_reviewer(): void
    {
        $moderator = User::factory()->create();
        $moderator->assignRole('Super Admin');
        $reviewer = User::factory()->create(['name' => 'Former Customer']);
        $vendor = $this->vendorFor(User::factory()->create());
        $review = Review::create([
            'user_id' => $reviewer->id,
            'vendor_id' => $vendor->id,
            'rating' => 5,
        ]);
        $reviewer->delete();

        $this->actingAs($moderator)
            ->get(route('reviews.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('reviews.data.0.id', $review->id)
                ->where('reviews.data.0.user.name', 'Former Customer'));
    }

    public function test_vendor_admin_can_respond_only_to_reviews_for_their_assigned_vendor(): void
    {
        $administrator = User::factory()->create();
        $administrator->assignRole(Role::findByName('Vendor Admin', 'web'));
        $ownVendor = $this->vendorFor($administrator);
        $otherVendor = $this->vendorFor(User::factory()->create());
        $customer = User::factory()->create();
        $ownReview = Review::create([
            'user_id' => $customer->id,
            'vendor_id' => $ownVendor->id,
            'rating' => 4,
        ]);
        $otherReview = Review::create([
            'user_id' => $customer->id,
            'vendor_id' => $otherVendor->id,
            'rating' => 1,
        ]);

        $this->actingAs($administrator)
            ->put(route('reviews.respond', $ownReview), [
                'response' => 'Thank you for your feedback.',
            ])
            ->assertRedirect();

        $this->assertSame(
            'Thank you for your feedback.',
            $ownReview->fresh()->response,
        );

        $this->put(route('reviews.respond', $otherReview), [
            'response' => 'Unauthorized response.',
        ])->assertForbidden();

        $this->assertNull($otherReview->fresh()->response);
    }

    private function vendorFor(User $administrator): Vendor
    {
        return Vendor::create([
            'user_id' => $administrator->id,
            'name' => 'Sample Vendor',
            'location' => 'Main Campus',
        ]);
    }
}
