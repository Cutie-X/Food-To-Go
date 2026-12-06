<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use InvalidArgumentException;
use LogicException;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        /*
        |--------------------------------------------------------------------------
        | RBAC
        |--------------------------------------------------------------------------
        */

        $this->call(RolePermissionSeeder::class);

        $this->seedDemoAccount('super_admin', 'Super Admin', 'Super Admin');
        $this->seedDemoAccount('restricted', 'Restricted User', 'Customer');
    }

    private function seedDemoAccount(string $key, string $name, string $role): void
    {
        $credentials = config("demo.users.{$key}");
        $email = $credentials['email'] ?? null;
        $password = $credentials['password'] ?? null;

        if (blank($email) && blank($password)) {
            return;
        }

        if (
            ! is_string($email)
            || filter_var($email, FILTER_VALIDATE_EMAIL) === false
            || ! is_string($password)
            || mb_strlen($password) < 12
        ) {
            throw new InvalidArgumentException(
                "Demo account [{$key}] requires a valid email and a password of at least 12 characters."
            );
        }

        if (app()->isProduction()) {
            throw new LogicException('Demo accounts must not be seeded in production.');
        }

        $user = User::updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => $password,
                'email_verified_at' => now(),
            ]
        );

        $user->syncRoles($role);
    }
}