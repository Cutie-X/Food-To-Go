import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    LockKeyhole,
    Mail,
    Save,
    ShieldCheck,
    UserRound,
    UserRoundPen,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';

import {
    index as usersIndex,
    update,
} from '@/actions/App/Http/Controllers/UserController';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface User {
    id: number;
    name: string;
    email: string;
    role: string | null;
}

interface RoleOption {
    value: string;
    label: string;
}

interface Props {
    user: User;
    roles: RoleOption[];
}

interface AuthUser {
    permissions: string[];
}

interface PageProps extends Record<string, unknown> {
    auth: {
        user: AuthUser | null;
    };
}

export default function EditUser({ user, roles }: Props) {
    const { auth } = usePage<PageProps>().props;
    const canChangeRole =
        auth.user?.permissions.includes('users.change_role') ?? false;
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { data, setData, put, processing, errors, transform } = useForm<{
        name: string;
        email: string;
        password: string;
        password_confirmation: string;
        role: string | null;
    }>({
        name: user.name,
        email: user.email,
        password: '',
        password_confirmation: '',
        role: user.role,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        transform(({ role, ...formData }) =>
            canChangeRole ? { ...formData, role } : formData,
        );

        put(update.url(user.id));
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
                label: 'Not changed',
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
            <Head title="Edit User" />

            <div className="min-h-full px-4 py-6 md:px-6 lg:px-8 lg:py-8">
                <div className="mx-auto max-w-6xl">
                    {/* Back */}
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
                            <UserRoundPen className="size-5" />
                        </div>

                        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
                            <div>
                                <p className="mb-1 text-xs font-medium tracking-[0.18em] text-cyan-400 uppercase">
                                    User Management
                                </p>

                                <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                                    Edit User
                                </h1>

                                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                                    Update the user's account information, role,
                                    or password.
                                </p>
                            </div>

                            <div className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
                                <ShieldCheck className="size-4 text-cyan-400" />
                                Account #{user.id}
                            </div>
                        </div>
                    </div>

                    {/* Main Layout */}
                    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                        {/* Form */}
                        <form onSubmit={submit}>
                            <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                                {/* Account Details */}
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
                                                Update the user's basic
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
                                                    className="h-11 pl-9"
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
                                                <label
                                                    htmlFor="role"
                                                    className="text-sm font-medium"
                                                >
                                                    Role
                                                </label>

                                                <select
                                                    id="role"
                                                    value={data.role ?? ''}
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

                                                {errors.role && (
                                                    <p className="text-xs text-destructive">
                                                        {errors.role}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Password */}
                                <div className="p-6 md:p-7">
                                    <div className="mb-6 flex items-start gap-3">
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                                            <KeyRound className="size-4 text-muted-foreground" />
                                        </div>

                                        <div>
                                            <h2 className="font-semibold">
                                                Change Password
                                            </h2>

                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                Leave these fields empty to keep
                                                the current password.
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
                                                New Password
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
                                                    placeholder="Leave blank to keep current password"
                                                    className="h-11 pr-10 pl-9"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowPassword(
                                                            (value) => !value,
                                                        )
                                                    }
                                                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="size-4" />
                                                    ) : (
                                                        <Eye className="size-4" />
                                                    )}
                                                </button>
                                            </div>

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

                                        {/* Confirm */}
                                        <div className="space-y-2">
                                            <label
                                                htmlFor="password_confirmation"
                                                className="text-sm font-medium"
                                            >
                                                Confirm New Password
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
                                                    placeholder="Repeat new password"
                                                    className="h-11 pr-10 pl-9"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowConfirmPassword(
                                                            (value) => !value,
                                                        )
                                                    }
                                                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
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
                                        <Link href="/users">Cancel</Link>
                                    </Button>

                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="min-w-32"
                                    >
                                        {processing ? (
                                            <>
                                                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save />
                                                Save Changes
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </form>

                        {/* Right Panel */}
                        <div className="space-y-5">
                            {/* Preview */}
                            <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                                <div className="border-b px-5 py-4">
                                    <p className="text-xs font-medium tracking-[0.15em] text-muted-foreground uppercase">
                                        Account Preview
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
                                                        {data.name ||
                                                            'User Name'}
                                                    </p>

                                                    <p className="truncate text-xs text-muted-foreground">
                                                        {data.email ||
                                                            'email@example.com'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="rounded-lg border bg-background/50 px-3 py-2.5">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs text-muted-foreground">
                                                        Role
                                                    </span>

                                                    <span className="text-xs font-medium text-cyan-400">
                                                        {roles.find(
                                                            (role) =>
                                                                role.value ===
                                                                data.role,
                                                        )?.label ?? data.role}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Information */}
                            <div className="rounded-2xl border bg-card p-5 shadow-sm">
                                <div className="mb-4 flex items-center gap-2">
                                    <ShieldCheck className="size-4 text-cyan-400" />

                                    <h3 className="text-sm font-semibold">
                                        Account Information
                                    </h3>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-xs text-muted-foreground">
                                            User ID
                                        </span>

                                        <span className="text-xs font-medium">
                                            #{user.id}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-xs text-muted-foreground">
                                            Current Role
                                        </span>

                                        <span className="text-xs font-medium">
                                            {roles.find(
                                                (role) =>
                                                    role.value === data.role,
                                            )?.label ?? data.role}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-xs text-muted-foreground">
                                            Password
                                        </span>

                                        <span className="text-xs font-medium">
                                            {data.password
                                                ? 'Will be changed'
                                                : 'Unchanged'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Security Note */}
                            <div className="rounded-xl border border-cyan-500/10 bg-cyan-500/5 p-4">
                                <div className="flex gap-3">
                                    <LockKeyhole className="mt-0.5 size-4 shrink-0 text-cyan-400" />

                                    <p className="text-xs leading-5 text-muted-foreground">
                                        Leave the password fields empty if you
                                        only want to update the user's
                                        information or role.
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

EditUser.layout = {
    breadcrumbs: [
        {
            title: 'User Management',
            href: '/users',
        },
        {
            title: 'Edit User',
            href: usersIndex(),
        },
    ],
};
