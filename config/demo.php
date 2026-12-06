<?php

return [
    'users' => [
        'super_admin' => [
            'email' => env('DEMO_SUPER_ADMIN_EMAIL'),
            'password' => env('DEMO_SUPER_ADMIN_PASSWORD'),
        ],
        'restricted' => [
            'email' => env('DEMO_RESTRICTED_USER_EMAIL'),
            'password' => env('DEMO_RESTRICTED_USER_PASSWORD'),
        ],
    ],
];
