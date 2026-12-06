<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DatabaseSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_accounts_are_not_created_without_configured_credentials(): void
    {
        config([
            'demo.users.super_admin' => [
                'email' => null,
                'password' => null,
            ],
            'demo.users.restricted' => [
                'email' => null,
                'password' => null,
            ],
        ]);

        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('users', 0);
        $this->assertDatabaseHas('roles', [
            'name' => 'Super Admin',
            'guard_name' => 'web',
        ]);
        $this->assertDatabaseHas('roles', [
            'name' => 'Customer',
            'guard_name' => 'web',
        ]);
        $this->assertDatabaseHas('roles', [
            'name' => 'Proffessional Judger',
            'guard_name' => 'web',
        ]);

        $professionalJudger = Role::findByName('Proffessional Judger', 'web');
        $this->assertEqualsCanonicalizing(
            ['activity.view', 'dashboard.view', 'food.view', 'profile.view'],
            $professionalJudger->permissions->pluck('name')->all(),
        );
    }

    public function test_configured_demo_accounts_receive_roles_and_hashed_passwords(): void
    {
        $adminPassword = Str::random(32);
        $restrictedPassword = Str::random(32);

        config([
            'demo.users.super_admin' => [
                'email' => 'demo.admin@example.test',
                'password' => $adminPassword,
            ],
            'demo.users.restricted' => [
                'email' => 'demo.restricted@example.test',
                'password' => $restrictedPassword,
            ],
        ]);

        $this->seed(DatabaseSeeder::class);

        $admin = User::query()->where('email', 'demo.admin@example.test')->firstOrFail();
        $restrictedUser = User::query()->where('email', 'demo.restricted@example.test')->firstOrFail();

        $this->assertTrue(Hash::check($adminPassword, $admin->password));
        $this->assertTrue($admin->hasRole('Super Admin'));
        $this->assertTrue($admin->can('users.delete'));
        $this->assertNotNull($admin->email_verified_at);

        $this->assertTrue(Hash::check($restrictedPassword, $restrictedUser->password));
        $this->assertTrue($restrictedUser->hasRole('Customer'));
        $this->assertFalse($restrictedUser->can('users.delete'));
        $this->assertNotNull($restrictedUser->email_verified_at);
    }

    public function test_demo_account_credentials_must_be_configured_together(): void
    {
        config([
            'demo.users.super_admin' => [
                'email' => 'demo.admin@example.test',
                'password' => '',
            ],
        ]);

        $this->expectException(\InvalidArgumentException::class);

        $this->seed(DatabaseSeeder::class);
    }

    public function test_demo_accounts_cannot_be_seeded_in_production(): void
    {
        $this->app->detectEnvironment(fn () => 'production');

        config([
            'demo.users.super_admin' => [
                'email' => 'demo.admin@example.test',
                'password' => Str::random(32),
            ],
        ]);

        $this->expectException(\LogicException::class);

        $this->seed(DatabaseSeeder::class);
    }
}
