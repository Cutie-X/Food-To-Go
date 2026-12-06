<?php

namespace App\Enums;

enum UserRole: string
{
    case SuperAdmin = 'super_admin';
    case VendorAdmin = 'vendor_admin';
    case Customer = 'customer';

    public function label(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super Admin',
            self::VendorAdmin => 'Vendor Admin',
            self::Customer => 'Customer',
        };
    }
}