<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Database\Migrations\MigrationRepositoryInterface;
use Illuminate\Database\Migrations\Migrator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Mockery;
use RuntimeException;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DatabaseMaintenanceTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_can_view_read_only_database_status(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $superAdmin = User::factory()->create();
        $superAdmin->assignRole(Role::findByName('Super Admin', 'web'));

        $this->actingAs($superAdmin)
            ->get(route('database-maintenance.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('database/maintenance')
                ->where('connectionStatus', 'connected')
                ->where('migrationStatus', 'up_to_date')
                ->where('pendingMigrations', 0)
                ->where('driver', fn ($driver) => is_string($driver) && $driver !== '')
                ->has('checkedAt'));
    }

    public function test_non_super_admin_is_denied_even_if_granted_the_permission(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $vendorAdmin = User::factory()->create();
        $vendorAdmin->assignRole(Role::findByName('Vendor Admin', 'web'));
        $vendorAdmin->givePermissionTo('settings.manage_system');

        $this->actingAs($vendorAdmin)
            ->get(route('database-maintenance.index'))
            ->assertForbidden();
    }

    public function test_pending_migrations_are_reported_without_running_them(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $superAdmin = User::factory()->create();
        $superAdmin->assignRole(Role::findByName('Super Admin', 'web'));

        $repository = Mockery::mock(MigrationRepositoryInterface::class);
        $repository->shouldReceive('getRan')->once()->andReturn(['completed_migration']);

        $migrator = Mockery::mock(Migrator::class);
        $migrator->shouldReceive('paths')->once()->andReturn([]);
        $migrator->shouldReceive('getMigrationFiles')
            ->once()
            ->with([database_path('migrations')])
            ->andReturn([
                'completed_migration' => 'completed_migration.php',
                'pending_migration' => 'pending_migration.php',
            ]);
        $migrator->shouldReceive('repositoryExists')->once()->andReturn(true);
        $migrator->shouldReceive('getRepository')->once()->andReturn($repository);
        $this->app->instance(Migrator::class, $migrator);

        $this->actingAs($superAdmin)
            ->get(route('database-maintenance.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('migrationStatus', 'pending')
                ->where('appliedMigrations', 1)
                ->where('pendingMigrations', 1));
    }

    public function test_connection_errors_are_sanitized_in_the_status_page(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $superAdmin = User::factory()->create();
        $superAdmin->assignRole(Role::findByName('Super Admin', 'web'));
        $superAdmin->load('roles.permissions', 'permissions');

        DB::shouldReceive('connection')
            ->once()
            ->with(config('database.default'))
            ->andThrow(new RuntimeException('Sensitive connection details'));

        $this->actingAs($superAdmin)
            ->get(route('database-maintenance.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('connectionStatus', 'unavailable')
                ->where('migrationStatus', 'unavailable'))
            ->assertDontSee('Sensitive connection details');
    }

    public function test_customers_cannot_view_database_status(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $customer = User::factory()->create();
        $customer->assignRole(Role::findByName('Customer', 'web'));

        $this->actingAs($customer)
            ->get(route('database-maintenance.index'))
            ->assertForbidden();
    }
}
