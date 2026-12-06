<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        /*
        |--------------------------------------------------------------------------
        | Reset Spatie Permission Cache
        |--------------------------------------------------------------------------
        */
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        /*
        |--------------------------------------------------------------------------
        | Permissions
        |--------------------------------------------------------------------------
        |
        | These are the possible actions available in the Food to Go system.
        | Roles are simply collections of these permissions.
        |
        */

        $permissions = [

            /*
            |--------------------------------------------------------------------------
            | Dashboard
            |--------------------------------------------------------------------------
            */
            'dashboard.view',

            /*
            |--------------------------------------------------------------------------
            | User Management
            |--------------------------------------------------------------------------
            */
            'users.view',
            'users.view_details',
            'users.create',
            'users.edit',
            'users.delete',
            'users.restore',
            'users.force_delete',
            'users.view_deleted',
            'users.change_role',
            'users.change_status',
            'users.reset_password',

            /*
            |--------------------------------------------------------------------------
            | Vendor Management
            |--------------------------------------------------------------------------
            */
            'vendors.view',
            'vendors.view_details',
            'vendors.create',
            'vendors.edit',
            'vendors.delete',
            'vendors.restore',
            'vendors.force_delete',
            'vendors.view_deleted',
            'vendors.activate',
            'vendors.deactivate',
            'vendors.assign_admin',
            'vendors.manage_assigned_vendor',

            /*
            |--------------------------------------------------------------------------
            | Food / Menu Management
            |--------------------------------------------------------------------------
            */
            'food.view',
            'food.view_details',
            'food.create',
            'food.edit',
            'food.delete',
            'food.restore',
            'food.force_delete',
            'food.view_deleted',
            'food.change_availability',
            'food.manage_price',
            'food.manage_category',
            'food.manage_image',

            /*
            |--------------------------------------------------------------------------
            | Vendor & Food Browsing
            |--------------------------------------------------------------------------
            */
            'vendors.browse',
            'vendors.search',
            'vendors.filter',
            'vendors.sort',

            'food.browse',
            'food.search',
            'food.filter',
            'food.sort',

            /*
            |--------------------------------------------------------------------------
            | Reviews & Ratings
            |--------------------------------------------------------------------------
            */
            'reviews.view',
            'reviews.view_details',
            'reviews.create',
            'reviews.edit',
            'reviews.delete',
            'reviews.restore',
            'reviews.force_delete',
            'reviews.view_deleted',
            'reviews.moderate',
            'reviews.hide',
            'reviews.report',
            'reviews.respond',

            /*
            |--------------------------------------------------------------------------
            | Reports
            |--------------------------------------------------------------------------
            */
            'reports.view',
            'reports.generate',
            'reports.export',
            'reports.download',
            'reports.view_user_reports',
            'reports.view_vendor_reports',
            'reports.view_food_reports',
            'reports.view_review_reports',
            'reports.view_activity_reports',

            /*
            |--------------------------------------------------------------------------
            | Activity / Audit Logs
            |--------------------------------------------------------------------------
            */
            'activity.view',
            'activity.view_details',
            'activity.search',
            'activity.filter',
            'activity.export',

            /*
            |--------------------------------------------------------------------------
            | Settings
            |--------------------------------------------------------------------------
            */
            'settings.view',
            'settings.edit',
            'settings.manage_users',
            'settings.manage_roles',
            'settings.manage_permissions',
            'settings.manage_theme',
            'settings.manage_system',

            /*
            |--------------------------------------------------------------------------
            | Theme
            |--------------------------------------------------------------------------
            */
            'theme.view',
            'theme.change',
            'theme.manage',

            /*
            |--------------------------------------------------------------------------
            | Account / Profile
            |--------------------------------------------------------------------------
            */
            'profile.view',
            'profile.edit',
            'profile.change_password',
            'profile.change_email',
            'profile.manage_security',
        ];

        /*
        |--------------------------------------------------------------------------
        | Create Permissions
        |--------------------------------------------------------------------------
        */

        foreach ($permissions as $permission) {
            Permission::firstOrCreate([
                'name' => $permission,
                'guard_name' => 'web',
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Create Initial Roles
        |--------------------------------------------------------------------------
        |
        | These are our starting roles, NOT a limitation.
        |
        | More roles can be added later without changing the architecture.
        |
        */

        $superAdmin = Role::firstOrCreate([
            'name' => 'Super Admin',
            'guard_name' => 'web',
        ]);

        $vendorAdmin = Role::firstOrCreate([
            'name' => 'Vendor Admin',
            'guard_name' => 'web',
        ]);

        $customer = Role::firstOrCreate([
            'name' => 'Customer',
            'guard_name' => 'web',
        ]);

        $professionalJudger = Role::firstOrCreate([
            'name' => 'Proffessional Judger',
            'guard_name' => 'web',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Super Admin Permissions
        |--------------------------------------------------------------------------
        |
        | Super Admin receives every permission currently defined.
        |
        */

        $superAdmin->syncPermissions(
            Permission::where('guard_name', 'web')->get()
        );

        /*
        |--------------------------------------------------------------------------
        | Vendor Admin Permissions
        |--------------------------------------------------------------------------
        */

        $vendorAdmin->syncPermissions([
            'dashboard.view',

            'vendors.view',
            'vendors.view_details',
            'vendors.edit',
            'vendors.activate',
            'vendors.deactivate',
            'vendors.manage_assigned_vendor',

            'food.view',
            'food.view_details',
            'food.create',
            'food.edit',
            'food.delete',
            'food.restore',
            'food.view_deleted',
            'food.change_availability',
            'food.manage_price',
            'food.manage_category',
            'food.manage_image',

            'food.browse',
            'food.search',
            'food.filter',
            'food.sort',

            'vendors.browse',
            'vendors.search',
            'vendors.filter',
            'vendors.sort',

            'reviews.view',
            'reviews.view_details',
            'reviews.respond',

            'reports.view_vendor_reports',

            'profile.view',
            'profile.edit',
            'profile.change_password',
            'profile.change_email',
            'profile.manage_security',

            'theme.view',
            'theme.change',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Customer Permissions
        |--------------------------------------------------------------------------
        */

        $customer->syncPermissions([
            'dashboard.view',

            'vendors.browse',
            'vendors.search',
            'vendors.filter',
            'vendors.sort',

            'food.browse',
            'food.search',
            'food.filter',
            'food.sort',

            'reviews.view',
            'reviews.view_details',
            'reviews.create',
            'reviews.edit',
            'reviews.delete',
            'reviews.report',

            'profile.view',
            'profile.edit',
            'profile.change_password',
            'profile.change_email',
            'profile.manage_security',

            'theme.view',
            'theme.change',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Professional Judger Permissions
        |--------------------------------------------------------------------------
        */

        $professionalJudger->syncPermissions([
            'dashboard.view',
            'food.view',
            'activity.view',
            'profile.view',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Clear Permission Cache
        |--------------------------------------------------------------------------
        */

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
