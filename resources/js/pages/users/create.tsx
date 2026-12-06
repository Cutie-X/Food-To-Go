import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    LockKeyhole,
    Mail,
    ShieldCheck,
    UserPlus,
    UserRound,
} from 'lucide-react';
import type { FormEvent} from 'react';
import { useMemo, useState } from 'react';

import { store } from '@/actions/App/Http/Controllers/UserController';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface RoleOption {
    value: string;
    label: string;
}

interface AuthUser {
    id: number;
    name: string;
    email: string;
    roles: string[];
    permissions: string[];
}

interface PageProps extends Record<string, unknown> {
    auth: {
        user: AuthUser | null;
    };
}

export default function CreateUser({
    roles,
}: {
    roles: RoleOption[];
}) {
    const { auth } = usePage<PageProps>().props;

    const canChangeRole =
        auth.user?.permissions.includes('users.change_role') ?? false;

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const defaultRole = canChangeRole && roles.length > 0 ? roles[0].value : '';

    const { data, setData, post, processing, errors, transform } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: defaultRole,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        transform(({ role, ...formData }) =>
            canChangeRole ? { ...formData, role } : formData,
        );

        post(store.url());
    };

    const initials = useMemo(() => {
        if (!data.name.trim()) {
            return 'U';
        }

        return data.name
            .trim()
            .split(/\s+/)
            .map((part) => part.charAt(0))
            .join('')
            .slice(0, 2)
            .toUpperCase();
    }, [data.name]);

    const passwordStrength = useMemo(() => {
        const password = data.password;

        if (!password) {
            return {
                label: 'Not set',
                percentage: 0,
            };
        }

        let score = 0;

        if (password.length >= 8) {
score++;
}

        if (password.length >= 12) {
score++;
}

        if (/[A-Z]/.test(password)) {
score++;
}

        if (/[0-9]/.test(password)) {
score++;
}

        if (/[^A-Za-z0-9]/.test(password)) {
score++;
}

        if (score <= 1) {
            return {
                label: 'Weak',
                percentage: 25,
            };
        }

        if (score <= 3) {
            return {
                label: 'Moderate',
                percentage: 60,
            };
        }

        return {
            label: 'Strong',
            percentage: 100,
        };
    }, [data.password]);

    const passwordMatches =
        data.password_confirmation.length > 0 &&
        data.password === data.password_confirmation;

    return (
        <>
            <Head title="Create User" />

            <div className="min-h-full px-4 py-6 md:px-6 lg:px-8 lg:py-8">
                <div className="mx-auto max-w-6xl">

                    {/* Top navigation */}
                    <div className="mb-8">
                        <Button
                            variant="ghost"
                            asChild
                            className="-ml-3 text-muted-foreground hover:text-foreground"
                        >
                            <Link href="/users">
                                <ArrowLeft className="size-4" />
                                Back to Users
                            </Link>
                        </Button>
                    </div>

                    {/* Header */}
                    <div className="mb-8">
                        <div className="mb-4 inline-flex size-11 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                            <UserPlus className="size-5" />
                        </div>

                        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
                            <div>
                                <p className="mb-1 text-xs font-medium uppercase tracking-[0.18em] text-cyan-400">
                                    User Management
                                </p>

                                <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                                    Create New User
                                </h1>

                                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                                    Create a new account and configure its
                                    basic account credentials.
                                </p>
                            </div>

                            <div className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
                                <ShieldCheck className="size-4 text-cyan-400" />
                                Secure account creation
                            </div>
                        </div>
                    </div>

                    {/* Main layout */}
                    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">

                        {/* Form */}
                        <form onSubmit={submit}>
                            <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">

                                {/* Account section */}
                                <div className="border-b p-6 md:p-7">
                                    <div className="mb-6 flex items-start gap-3">
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                                            <UserRound className="size-4 text-muted-foreground" />
                                        </div>

                                        <div>
                                            <h2 className="font-semibold">
                                                Account Details
                                            </h2>

                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                Enter the user's basic
                                                information.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-5">

                                        {/* Name */}
                                        <div className="space-y-2">
                                            <label
                                                htmlFor="name"
                                                className="text-sm font-medium"
                                            >
                                                Full Name
                                            </label>

                                            <div className="relative">
                                                <UserRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                                <Input
                                                    id="name"
                                                    value={data.name}
                                                    onChange={(event) =>
                                                        setData(
                                                            'name',
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="e.g. Juan Dela Cruz"
                                                    className="h-11 pl-9"
                                                    autoFocus
                                                />
                                            </div>

                                            {errors.name && (
                                                <p className="text-xs text-destructive">
                                                    {errors.name}
                                                </p>
                                            )}
                                        </div>

                                        {/* Email */}
                                        <div className="space-y-2">
                                            <label
                                                htmlFor="email"
                                                className="text-sm font-medium"
                                            >
                                                Email Address
                                            </label>

                                            <div className="relative">
                                                <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                                <Input
                                                    id="email"
                                                    type="email"
                                                    value={data.email}
                                                    onChange={(event) =>
                                                        setData(
                                                            'email',
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="user@example.com"
                                                    className="h-11 pl-9"
                                                />
                                            </div>

                                            {errors.email && (
                                                <p className="text-xs text-destructive">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>

                                        {/* Role */}
                                        {canChangeRole && (
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <label
                                                    htmlFor="role"
                                                    className="text-sm font-medium"
                                                >
                                                    Role
                                                </label>
                                            </div>

                                            <select
                                                id="role"
                                                value={data.role}
                                                onChange={(event) =>
                                                    setData(
                                                        'role',
                                                        event.target.value,
                                                    )
                                                }
                                                className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                                            >
                                                {roles.map((role) => (
                                                    <option
                                                        key={role.value}
                                                        value={role.value}
                                                    >
                                                        {role.label}
                                                    </option>
                                                ))}
                                            </select>

                                            <p className="text-xs text-muted-foreground">
                                                You have permission to assign a
                                                role to this account.
                                            </p>

                                            {errors.role && (
                                                <p className="text-xs text-destructive">
                                                    {errors.role}
                                                </p>
                                            )}
                                        </div>
                                        )}
                                    </div>
                                </div>

                                {/* Security section */}
                                <div className="p-6 md:p-7">
                                    <div className="mb-6 flex items-start gap-3">
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                                            <KeyRound className="size-4 text-muted-foreground" />
                                        </div>

                                        <div>
                                            <h2 className="font-semibold">
                                                Account Security
                                            </h2>

                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                Set a secure password for this
                                                account.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid gap-5 md:grid-cols-2">

                                        {/* Password */}
                                        <div className="space-y-2">
                                            <label
                                                htmlFor="password"
                                                className="text-sm font-medium"
                                            >
                                                Password
                                            </label>

                                            <div className="relative">
                                                <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                                <Input
                                                    id="password"
                                                    type={
                                                        showPassword
                                                            ? 'text'
                                                            : 'password'
                                                    }
                                                    value={data.password}
                                                    onChange={(event) =>
                                                        setData(
                                                            'password',
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="Minimum 8 characters"
                                                    className="h-11 pr-10 pl-9"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowPassword(
                                                            (value) => !value,
                                                        )
                                                    }
                                                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="size-4" />
                                                    ) : (
                                                        <Eye className="size-4" />
                                                    )}
                                                </button>
                                            </div>

                                            {/* Password strength */}
                                            {data.password && (
                                                <div className="space-y-1.5 pt-1">
                                                    <div className="flex items-center justify-between text-[11px]">
                                                        <span className="text-muted-foreground">
                                                            Password strength
                                                        </span>

                                                        <span
                                                            className={
                                                                passwordStrength.label ===
                                                                'Strong'
                                                                    ? 'font-medium text-cyan-400'
                                                                    : passwordStrength.label ===
                                                                        'Moderate'
                                                                      ? 'font-medium text-amber-400'
                                                                      : 'font-medium text-destructive'
                                                            }
                                                        >
                                                            {
                                                                passwordStrength.label
                                                            }
                                                        </span>
                                                    </div>

                                                    <div className="h-1 overflow-hidden rounded-full bg-muted">
                                                        <div
                                                            className="h-full rounded-full bg-cyan-400 transition-all duration-300"
                                                            style={{
                                                                width: `${passwordStrength.percentage}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            {errors.password && (
                                                <p className="text-xs text-destructive">
                                                    {errors.password}
                                                </p>
                                            )}
                                        </div>

                                        {/* Confirm password */}
                                        <div className="space-y-2">
                                            <label
                                                htmlFor="password_confirmation"
                                                className="text-sm font-medium"
                                            >
                                                Confirm Password
                                            </label>

                                            <div className="relative">
                                                <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                                <Input
                                                    id="password_confirmation"
                                                    type={
                                                        showConfirmPassword
                                                            ? 'text'
                                                            : 'password'
                                                    }
                                                    value={
                                                        data.password_confirmation
                                                    }
                                                    onChange={(event) =>
                                                        setData(
                                                            'password_confirmation',
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="Repeat password"
                                                    className="h-11 pr-10 pl-9"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowConfirmPassword(
                                                            (value) => !value,
                                                        )
                                                    }
                                                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                                                >
                                                    {showConfirmPassword ? (
                                                        <EyeOff className="size-4" />
                                                    ) : (
                                                        <Eye className="size-4" />
                                                    )}
                                                </button>
                                            </div>

                                            {passwordMatches && (
                                                <div className="flex items-center gap-1.5 text-xs text-cyan-400">
                                                    <CheckCircle2 className="size-3.5" />
                                                    Passwords match
                                                </div>
                                            )}

                                            {errors.password_confirmation && (
                                                <p className="text-xs text-destructive">
                                                    {
                                                        errors.password_confirmation
                                                    }
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="flex flex-col-reverse gap-3 border-t bg-muted/10 p-5 sm:flex-row sm:justify-end md:px-7">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        asChild
                                        disabled={processing}
                                    >
                                        <Link href="/users">
                                            Cancel
                                        </Link>
                                    </Button>

                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="min-w-32"
                                    >
                                        {processing ? (
                                            <>
                                                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                                Creating...
                                            </>
                                        ) : (
                                            <>
                                                <UserPlus />
                                                Create User
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </form>

                        {/* Right panel */}
                        <div className="space-y-5">

                            {/* Live preview */}
                            <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                                <div className="border-b px-5 py-4">
                                    <p className="text-xs font-medium uppercase tracking-[0.15em] text-muted-foreground">
                                        Live Preview
                                    </p>
                                </div>

                                <div className="p-5">
                                    <div className="relative overflow-hidden rounded-xl border bg-muted/20 p-5">
                                        <div className="absolute -top-12 -right-12 size-32 rounded-full bg-cyan-500/10 blur-2xl" />

                                        <div className="relative">
                                            <div className="mb-5 flex items-center gap-3">
                                                <div className="flex size-14 items-center justify-center rounded-full border border-cyan-500/20 bg-cyan-500/10 text-sm font-semibold text-cyan-400">
                                                    {initials}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold">
                                                        {data.name || 'New User'}
                                                    </p>

                                                    <p className="truncate text-xs text-muted-foreground">
                                                        {data.email ||
                                                            'email@example.com'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 rounded-lg border bg-background/50 px-3 py-2.5">
                                                <span className="size-2 rounded-full bg-cyan-400" />

                                                <span className="text-xs text-muted-foreground">
                                                    Account ready to be created
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Requirements */}
                            <div className="rounded-2xl border bg-card p-5 shadow-sm">
                                <div className="mb-4 flex items-center gap-2">
                                    <ShieldCheck className="size-4 text-cyan-400" />

                                    <h3 className="text-sm font-semibold">
                                        Account Requirements
                                    </h3>
                                </div>

                                <div className="space-y-3">
                                    <Requirement
                                        active={data.name.trim().length > 0}
                                        text="Full name is provided"
                                    />

                                    <Requirement
                                        active={
                                            data.email.includes('@') &&
                                            data.email.includes('.')
                                        }
                                        text="Valid email address"
                                    />

                                    <Requirement
                                        active={data.password.length >= 8}
                                        text="Password has at least 8 characters"
                                    />

                                    <Requirement
                                        active={passwordMatches}
                                        text="Passwords match"
                                    />

                                    <Requirement
                                        active={
                                            canChangeRole && data.role.length > 0
                                        }
                                        text={
                                            canChangeRole
                                                ? 'User role can be assigned'
                                                : 'Role assignment restricted'
                                        }
                                    />
                                </div>
                            </div>

                            {/* Security note */}
                            <div className="rounded-xl border border-cyan-500/10 bg-cyan-500/5 p-4">
                                <div className="flex gap-3">
                                    <LockKeyhole className="mt-0.5 size-4 shrink-0 text-cyan-400" />

                                    <p className="text-xs leading-5 text-muted-foreground">
                                        Passwords are securely processed by
                                        the application and are never displayed
                                        after the account is created.
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

function Requirement({
    active,
    text,
}: {
    active: boolean;
    text: string;
}) {
    return (
        <div className="flex items-center gap-2.5">
            <div
                className={`flex size-5 items-center justify-center rounded-full border transition-colors ${
                    active
                        ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400'
                        : 'border-border text-transparent'
                }`}
            >
                <Check className="size-3" />
            </div>

            <span
                className={`text-xs transition-colors ${
                    active
                        ? 'text-foreground'
                        : 'text-muted-foreground'
                }`}
            >
                {text}
            </span>
        </div>
    );
}
