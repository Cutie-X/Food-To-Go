<?php

use App\Http\Controllers\CatalogController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DatabaseMaintenanceController;
use App\Http\Controllers\FoodItemController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\ReportsController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\VendorController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/explore/vendors', [CatalogController::class, 'vendors'])
        ->name('catalog.vendors.index')
        ->middleware('permission:vendors.browse');
    Route::get('/explore/vendors/{vendor}', [CatalogController::class, 'vendor'])
        ->name('catalog.vendors.show')
        ->middleware('permission:vendors.browse');
    Route::get('/explore/food', [CatalogController::class, 'food'])
        ->name('catalog.food.index')
        ->middleware('permission:food.browse');
    Route::get('/explore/food/{foodItem}', [CatalogController::class, 'foodItem'])
        ->name('catalog.food.show')
        ->middleware('permission:food.browse');

    /*
    |--------------------------------------------------------------------------
    | Dashboard
    |--------------------------------------------------------------------------
    */

    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->name('dashboard')
        ->middleware('permission:dashboard.view');

    Route::get('/database-maintenance', [DatabaseMaintenanceController::class, 'index'])
        ->name('database-maintenance.index')
        ->middleware('permission:settings.manage_system');

    /*
    |--------------------------------------------------------------------------
    | Reports
    |--------------------------------------------------------------------------
    */

    Route::get('/reports', [ReportsController::class, 'index'])
        ->name('reports.index')
        ->middleware('permission:reports.view,reports.view_vendor_reports');

    Route::get('/reports/export', [ReportsController::class, 'export'])
        ->name('reports.export')
        ->middleware('permission:reports.export,reports.view_vendor_reports');

    /*
    |--------------------------------------------------------------------------
    | Customer Reviews
    |--------------------------------------------------------------------------
    */

    Route::get('/reviews', [ReviewController::class, 'index'])
        ->name('reviews.index')
        ->middleware('permission:reviews.view');

    Route::post('/reviews', [ReviewController::class, 'store'])
        ->name('reviews.store')
        ->middleware('permission:reviews.create');

    Route::put('/reviews/{review}', [ReviewController::class, 'update'])
        ->name('reviews.update')
        ->middleware('permission:reviews.edit');

    Route::delete('/reviews/{review}', [ReviewController::class, 'destroy'])
        ->name('reviews.destroy')
        ->middleware('permission:reviews.delete');

    Route::put('/reviews/{review}/response', [ReviewController::class, 'respond'])
        ->name('reviews.respond')
        ->middleware('permission:reviews.respond');

    /*
    |--------------------------------------------------------------------------
    | Role Management
    |--------------------------------------------------------------------------
    */

    Route::get('/roles', [RoleController::class, 'index'])
        ->name('roles.index')
        ->middleware('permission:settings.manage_roles');

    Route::get('/roles/create', [RoleController::class, 'create'])
        ->name('roles.create')
        ->middleware('permission:settings.manage_roles');

    Route::post('/roles', [RoleController::class, 'store'])
        ->name('roles.store')
        ->middleware('permission:settings.manage_roles');

    Route::get('/roles/{role}/edit', [RoleController::class, 'edit'])
        ->name('roles.edit')
        ->middleware('permission:settings.manage_roles');

    Route::put('/roles/{role}', [RoleController::class, 'update'])
        ->name('roles.update')
        ->middleware('permission:settings.manage_roles');

    Route::delete('/roles/{role}', [RoleController::class, 'destroy'])
        ->name('roles.destroy')
        ->middleware('permission:settings.manage_roles');

    /*
    |--------------------------------------------------------------------------
    | Permission Management
    |--------------------------------------------------------------------------
    */

    Route::get('/permissions', [PermissionController::class, 'index'])
        ->name('permissions.index')
        ->middleware('permission:settings.manage_permissions');

    Route::get('/permissions/create', [PermissionController::class, 'create'])
        ->name('permissions.create')
        ->middleware('permission:settings.manage_permissions');

    Route::post('/permissions', [PermissionController::class, 'store'])
        ->name('permissions.store')
        ->middleware('permission:settings.manage_permissions');

    Route::get('/permissions/{permission}/edit', [PermissionController::class, 'edit'])
        ->name('permissions.edit')
        ->middleware('permission:settings.manage_permissions');

    Route::put('/permissions/{permission}', [PermissionController::class, 'update'])
        ->name('permissions.update')
        ->middleware('permission:settings.manage_permissions');

    Route::delete('/permissions/{permission}', [PermissionController::class, 'destroy'])
        ->name('permissions.destroy')
        ->middleware('permission:settings.manage_permissions');

    /*
    |--------------------------------------------------------------------------
    | User Management
    |--------------------------------------------------------------------------
    */

    // View users
    Route::get('/users', [UserController::class, 'index'])
        ->name('users.index')
        ->middleware('permission:users.view');

    // Create user form
    Route::get('/users/create', [UserController::class, 'create'])
        ->name('users.create')
        ->middleware('permission:users.create');

    // Store new user
    Route::post('/users', [UserController::class, 'store'])
        ->name('users.store')
        ->middleware('permission:users.create');

    // View deleted users
    Route::get('/users/deleted', [UserController::class, 'deleted'])
        ->name('users.deleted')
        ->middleware('permission:users.view_deleted');

    // Restore deleted user
    Route::patch('/users/{user}/restore', [UserController::class, 'restore'])
        ->name('users.restore')
        ->withTrashed()
        ->middleware('permission:users.restore');

    // Permanently delete user
    Route::delete('/users/{user}/force-delete', [UserController::class, 'forceDelete'])
        ->name('users.force_delete')
        ->withTrashed()
        ->middleware('permission:users.force_delete');

    // View individual user
    Route::get('/users/{user}', [UserController::class, 'show'])
        ->name('users.show')
        ->middleware('permission:users.view_details');

    // Edit user form
    Route::get('/users/{user}/edit', [UserController::class, 'edit'])
        ->name('users.edit')
        ->middleware('permission:users.edit');

    // Update user
    Route::put('/users/{user}', [UserController::class, 'update'])
        ->name('users.update')
        ->middleware('permission:users.edit');

    // Delete user
    Route::delete('/users/{user}', [UserController::class, 'destroy'])
        ->name('users.destroy')
        ->middleware('permission:users.delete');

    /*
    |--------------------------------------------------------------------------
    | Vendor Management
    |--------------------------------------------------------------------------
    */

    // View vendors
    Route::get('/vendors', [VendorController::class, 'index'])
        ->name('vendors.index')
        ->middleware('permission:vendors.view');

    // Create vendor form
    Route::get('/vendors/create', [VendorController::class, 'create'])
        ->name('vendors.create')
        ->middleware('permission:vendors.create');

    // Store new vendor
    Route::post('/vendors', [VendorController::class, 'store'])
        ->name('vendors.store')
        ->middleware('permission:vendors.create');

    // View deleted vendors
    Route::get('/vendors/deleted', [VendorController::class, 'deleted'])
        ->name('vendors.deleted')
        ->middleware('permission:vendors.view_deleted');

    // Restore deleted vendor
    Route::patch('/vendors/{vendor}/restore', [VendorController::class, 'restore'])
        ->name('vendors.restore')
        ->withTrashed()
        ->middleware('permission:vendors.restore');

    // Permanently delete vendor
    Route::delete('/vendors/{vendor}/force-delete', [VendorController::class, 'forceDelete'])
        ->name('vendors.force_delete')
        ->withTrashed()
        ->middleware('permission:vendors.force_delete');

    // View individual vendor
    Route::get('/vendors/{vendor}', [VendorController::class, 'show'])
        ->name('vendors.show')
        ->middleware('permission:vendors.view_details');

    // Edit vendor form
    Route::get('/vendors/{vendor}/edit', [VendorController::class, 'edit'])
        ->name('vendors.edit')
        ->middleware('permission:vendors.edit');

    // Update vendor
    Route::put('/vendors/{vendor}', [VendorController::class, 'update'])
        ->name('vendors.update')
        ->middleware('permission:vendors.edit');

    // Delete vendor
    Route::delete('/vendors/{vendor}', [VendorController::class, 'destroy'])
        ->name('vendors.destroy')
        ->middleware('permission:vendors.delete');

    /*
    |--------------------------------------------------------------------------
    | Food Item Management
    |--------------------------------------------------------------------------
    */

    // View food items
    Route::get('/food-items', [FoodItemController::class, 'index'])
        ->name('food-items.index')
        ->middleware('permission:food.view');

    // Create food item form
    // IMPORTANT: This must come before /food-items/{foodItem}
    Route::get('/food-items/create', [FoodItemController::class, 'create'])
        ->name('food-items.create')
        ->middleware('permission:food.create');

    // Store new food item
    Route::post('/food-items', [FoodItemController::class, 'store'])
        ->name('food-items.store')
        ->middleware('permission:food.create');

    // View deleted food items
    // IMPORTANT: This must come before /food-items/{foodItem}
    Route::get('/food-items/deleted', [FoodItemController::class, 'deleted'])
        ->name('food-items.deleted')
        ->middleware('permission:food.view_deleted');

    // Restore deleted food item
    Route::patch('/food-items/{foodItem}/restore', [FoodItemController::class, 'restore'])
        ->name('food-items.restore')
        ->withTrashed()
        ->middleware('permission:food.restore');

    // Permanently delete food item
    Route::delete('/food-items/{foodItem}/force-delete', [FoodItemController::class, 'forceDelete'])
        ->name('food-items.force_delete')
        ->withTrashed()
        ->middleware('permission:food.force_delete');

    // View individual food item
    Route::get('/food-items/{foodItem}', [FoodItemController::class, 'show'])
        ->name('food-items.show')
        ->middleware('permission:food.view_details');

    // Edit food item form
    Route::get('/food-items/{foodItem}/edit', [FoodItemController::class, 'edit'])
        ->name('food-items.edit')
        ->middleware('permission:food.edit');

    // Update food item
    Route::put('/food-items/{foodItem}', [FoodItemController::class, 'update'])
        ->name('food-items.update')
        ->middleware('permission:food.edit');

    // Soft delete food item
    Route::delete('/food-items/{foodItem}', [FoodItemController::class, 'destroy'])
        ->name('food-items.destroy')
        ->middleware('permission:food.delete');
});

require __DIR__.'/settings.php';
