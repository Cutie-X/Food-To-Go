import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    CheckCircle2,
    ImagePlus,
    MapPin,
    Save,
    ShieldCheck,
    Store,
    Upload,
    UserRound,
    X,
} from 'lucide-react';
import type { DragEvent, FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import { create as createVendor } from '@/actions/App/Http/Controllers/VendorController';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface EligibleAdministrator {
    id: number;
    name: string;
    email: string;
}

interface Props {
    eligibleAdministrators: EligibleAdministrator[];
    canAssignAdministrator: boolean;
}

export default function CreateVendor({
    eligibleAdministrators,
    canAssignAdministrator,
}: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [preview, setPreview] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const { data, setData, post, processing, errors, transform } = useForm<{
        user_id: string;
        name: string;
        location: string;
        description: string;
        image: File | null;
        is_active: boolean;
    }>({
        user_id: '',
        name: '',
        location: '',
        description: '',
        image: null,
        is_active: true,
    });

    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const handleFile = (file: File) => {
        if (!file.type.startsWith('image/')) {
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            return;
        }

        if (preview) {
            URL.revokeObjectURL(preview);
        }

        setData('image', file);
        setPreview(URL.createObjectURL(file));
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (file) {
            handleFile(file);
        }
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);

        const file = event.dataTransfer.files?.[0];

        if (file) {
            handleFile(file);
        }
    };

    const removeImage = () => {
        if (preview) {
            URL.revokeObjectURL(preview);
        }

        setPreview(null);
        setData('image', null);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        transform(({ user_id, ...formData }) =>
            canAssignAdministrator ? { ...formData, user_id } : formData,
        );

        post('/vendors');
    };

    const selectedAdmin = eligibleAdministrators.find(
        (admin) => String(admin.id) === data.user_id,
    );

    return (
        <>
            <Head title="Create Vendor" />

            <div className="min-h-full px-4 py-6 md:px-6 lg:px-8 lg:py-8">
                <div className="mx-auto max-w-6xl">
                    {/* Back */}
                    <div className="mb-8">
                        <Button
                            variant="ghost"
                            asChild
                            className="-ml-3 text-muted-foreground hover:text-foreground"
                        >
                            <Link href="/vendors">
                                <ArrowLeft className="size-4" />
                                Back to Vendors
                            </Link>
                        </Button>
                    </div>

                    {/* Header */}
                    <div className="mb-8">
                        <div className="mb-4 inline-flex size-11 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                            <Store className="size-5" />
                        </div>

                        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
                            <div>
                                <p className="mb-1 text-xs font-medium tracking-[0.18em] text-cyan-400 uppercase">
                                    Vendor Management
                                </p>

                                <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                                    Add New Vendor
                                </h1>

                                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                                    Register a food vendor and assign its Vendor
                                    Administrator.
                                </p>
                            </div>

                            <div className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
                                <ShieldCheck className="size-4 text-cyan-400" />
                                Vendor Management
                            </div>
                        </div>
                    </div>

                    {/* Main */}
                    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                        <form onSubmit={submit}>
                            <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                                {/* Vendor Information */}
                                <div className="border-b p-6 md:p-7">
                                    <div className="mb-6 flex items-start gap-3">
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                                            <Store className="size-4 text-muted-foreground" />
                                        </div>

                                        <div>
                                            <h2 className="font-semibold">
                                                Vendor Information
                                            </h2>

                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                Enter the basic information
                                                about this food vendor.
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
                                                Vendor Name
                                            </label>

                                            <div className="relative">
                                                <Store className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                                <Input
                                                    id="name"
                                                    value={data.name}
                                                    onChange={(event) =>
                                                        setData(
                                                            'name',
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="e.g. Campus Cafe"
                                                    className="h-11 pl-9"
                                                />
                                            </div>

                                            {errors.name && (
                                                <p className="text-xs text-destructive">
                                                    {errors.name}
                                                </p>
                                            )}
                                        </div>

                                        {/* Location */}
                                        <div className="space-y-2">
                                            <label
                                                htmlFor="location"
                                                className="text-sm font-medium"
                                            >
                                                Location
                                            </label>

                                            <div className="relative">
                                                <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                                                <Input
                                                    id="location"
                                                    value={data.location}
                                                    onChange={(event) =>
                                                        setData(
                                                            'location',
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="e.g. Main Campus, Building A"
                                                    className="h-11 pl-9"
                                                />
                                            </div>

                                            {errors.location && (
                                                <p className="text-xs text-destructive">
                                                    {errors.location}
                                                </p>
                                            )}
                                        </div>

                                        {/* Description */}
                                        <div className="space-y-2">
                                            <label
                                                htmlFor="description"
                                                className="text-sm font-medium"
                                            >
                                                Description
                                                <span className="ml-1 font-normal text-muted-foreground">
                                                    (Optional)
                                                </span>
                                            </label>

                                            <textarea
                                                id="description"
                                                value={data.description}
                                                onChange={(event) =>
                                                    setData(
                                                        'description',
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder="Describe the vendor or the food they offer..."
                                                rows={5}
                                                className="flex w-full resize-none rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
                                            />

                                            {errors.description && (
                                                <p className="text-xs text-destructive">
                                                    {errors.description}
                                                </p>
                                            )}
                                        </div>

                                        {/* Image Upload */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">
                                                Vendor Image
                                                <span className="ml-1 font-normal text-muted-foreground">
                                                    (Optional)
                                                </span>
                                            </label>

                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                className="hidden"
                                                onChange={handleFileChange}
                                            />

                                            {!preview ? (
                                                <div
                                                    onDragOver={(event) => {
                                                        event.preventDefault();
                                                        setIsDragging(true);
                                                    }}
                                                    onDragLeave={() =>
                                                        setIsDragging(false)
                                                    }
                                                    onDrop={handleDrop}
                                                    onClick={() =>
                                                        fileInputRef.current?.click()
                                                    }
                                                    className={`group flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-all ${
                                                        isDragging
                                                            ? 'border-cyan-400 bg-cyan-400/10'
                                                            : 'border-muted-foreground/25 hover:border-cyan-400/50 hover:bg-muted/20'
                                                    }`}
                                                >
                                                    <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-cyan-500/10">
                                                        <Upload className="size-6 text-muted-foreground transition-colors group-hover:text-cyan-400" />
                                                    </div>

                                                    <p className="text-sm font-medium">
                                                        Drag & drop your image
                                                        here
                                                    </p>

                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        or click to browse from
                                                        your computer
                                                    </p>

                                                    <p className="mt-3 text-[11px] text-muted-foreground">
                                                        JPG, JPEG, PNG or WEBP •
                                                        Maximum 10MB
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="relative overflow-hidden rounded-xl border bg-muted/20">
                                                    <img
                                                        src={preview}
                                                        alt="Vendor preview"
                                                        className="h-64 w-full object-cover"
                                                    />

                                                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/70 px-4 py-3 backdrop-blur-sm">
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <ImagePlus className="size-4 shrink-0 text-cyan-400" />

                                                            <span className="truncate text-xs text-white">
                                                                {data.image
                                                                    ?.name ??
                                                                    'Selected image'}
                                                            </span>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={
                                                                removeImage
                                                            }
                                                            className="ml-3 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-red-500/80"
                                                        >
                                                            <X className="size-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            )}

                                            {errors.image && (
                                                <p className="text-xs text-destructive">
                                                    {errors.image}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {canAssignAdministrator && (
                                    <>
                                        {/* Administrator */}
                                        <div className="border-b p-6 md:p-7">
                                            <div className="mb-6 flex items-start gap-3">
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                                                    <UserRound className="size-4 text-muted-foreground" />
                                                </div>

                                                <div>
                                                    <h2 className="font-semibold">
                                                        Vendor Administrator
                                                    </h2>

                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        Assign an eligible
                                                        administrator account to
                                                        this vendor.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label
                                                    htmlFor="user_id"
                                                    className="text-sm font-medium"
                                                >
                                                    Eligible Administrator
                                                </label>

                                                <select
                                                    id="user_id"
                                                    value={data.user_id}
                                                    onChange={(event) =>
                                                        setData(
                                                            'user_id',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                                                >
                                                    <option value="">
                                                        Select an eligible
                                                        administrator
                                                    </option>

                                                    {eligibleAdministrators.map(
                                                        (admin) => (
                                                            <option
                                                                key={admin.id}
                                                                value={admin.id}
                                                            >
                                                                {admin.name} —{' '}
                                                                {admin.email}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>

                                                {eligibleAdministrators.length ===
                                                    0 && (
                                                    <p className="text-xs text-amber-500">
                                                        No eligible
                                                        administrators are
                                                        available. Grant a user
                                                        the vendor administrator
                                                        eligibility permission
                                                        first.
                                                    </p>
                                                )}

                                                {errors.user_id && (
                                                    <p className="text-xs text-destructive">
                                                        {errors.user_id}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* Status */}
                                <div className="p-6 md:p-7">
                                    <div className="mb-5 flex items-start gap-3">
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                                            <CheckCircle2 className="size-4 text-muted-foreground" />
                                        </div>

                                        <div>
                                            <h2 className="font-semibold">
                                                Vendor Status
                                            </h2>

                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                Choose whether the vendor should
                                                be available immediately.
                                            </p>
                                        </div>
                                    </div>

                                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/30">
                                        <input
                                            type="checkbox"
                                            checked={data.is_active}
                                            onChange={(event) =>
                                                setData(
                                                    'is_active',
                                                    event.target.checked,
                                                )
                                            }
                                            className="size-4 rounded border-input accent-cyan-500"
                                        />

                                        <div>
                                            <p className="text-sm font-medium">
                                                Active Vendor
                                            </p>

                                            <p className="text-xs text-muted-foreground">
                                                The vendor can be displayed and
                                                used in Food to Go.
                                            </p>
                                        </div>
                                    </label>
                                </div>

                                {/* Footer */}
                                <div className="flex flex-col-reverse gap-3 border-t bg-muted/10 p-5 sm:flex-row sm:justify-end md:px-7">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        asChild
                                        disabled={processing}
                                    >
                                        <Link href="/vendors">Cancel</Link>
                                    </Button>

                                    <Button
                                        type="submit"
                                        disabled={
                                            processing ||
                                            (canAssignAdministrator &&
                                                eligibleAdministrators.length ===
                                                    0)
                                        }
                                        className="min-w-32"
                                    >
                                        {processing ? (
                                            <>
                                                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                                Creating...
                                            </>
                                        ) : (
                                            <>
                                                <Save />
                                                Create Vendor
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
                                        Vendor Preview
                                    </p>
                                </div>

                                <div className="p-5">
                                    <div className="relative overflow-hidden rounded-xl border bg-muted/20">
                                        {preview ? (
                                            <img
                                                src={preview}
                                                alt="Vendor preview"
                                                className="h-44 w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-44 items-center justify-center bg-muted/20">
                                                <Store className="size-10 text-muted-foreground/40" />
                                            </div>
                                        )}

                                        <div className="p-4">
                                            <div className="flex items-start gap-3">
                                                <div className="flex size-12 shrink-0 items-center justify-center rounded-full border border-cyan-500/20 bg-cyan-500/10 text-sm font-semibold text-cyan-400">
                                                    {data.name
                                                        ? data.name
                                                              .trim()
                                                              .split(/\s+/)
                                                              .map((part) =>
                                                                  part.charAt(
                                                                      0,
                                                                  ),
                                                              )
                                                              .join('')
                                                              .slice(0, 2)
                                                              .toUpperCase()
                                                        : 'V'}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold">
                                                        {data.name ||
                                                            'New Vendor'}
                                                    </p>

                                                    <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
                                                        <MapPin className="size-3 shrink-0" />
                                                        {data.location ||
                                                            'Vendor location'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-4 space-y-2 rounded-lg border bg-background/50 px-3 py-3">
                                                <div className="flex items-center justify-between gap-3">
                                                    <span className="text-xs text-muted-foreground">
                                                        Administrator
                                                    </span>

                                                    <span className="truncate text-xs font-medium">
                                                        {selectedAdmin?.name ??
                                                            'Not selected'}
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between gap-3">
                                                    <span className="text-xs text-muted-foreground">
                                                        Status
                                                    </span>

                                                    <span
                                                        className={
                                                            data.is_active
                                                                ? 'inline-flex items-center gap-1.5 text-xs font-medium text-emerald-500'
                                                                : 'inline-flex items-center gap-1.5 text-xs font-medium text-amber-500'
                                                        }
                                                    >
                                                        <span className="size-1.5 rounded-full bg-current" />
                                                        {data.is_active
                                                            ? 'Active'
                                                            : 'Inactive'}
                                                    </span>
                                                </div>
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
                                        Vendor Requirements
                                    </h3>
                                </div>

                                <div className="space-y-3">
                                    <Requirement
                                        active={data.name.trim().length > 0}
                                        text="Vendor name is provided"
                                    />

                                    <Requirement
                                        active={data.location.trim().length > 0}
                                        text="Location is provided"
                                    />

                                    <Requirement
                                        active={data.user_id.length > 0}
                                        text="Eligible administrator is assigned"
                                    />

                                    <Requirement
                                        active={data.is_active}
                                        text="Vendor is active"
                                    />
                                </div>
                            </div>

                            {/* Upload Info */}
                            <div className="rounded-xl border border-cyan-500/10 bg-cyan-500/5 p-4">
                                <div className="flex gap-3">
                                    <ImagePlus className="mt-0.5 size-4 shrink-0 text-cyan-400" />

                                    <p className="text-xs leading-5 text-muted-foreground">
                                        Upload a clear image of the vendor.
                                        Supported formats are JPG, JPEG, PNG,
                                        and WEBP, with a maximum file size of
                                        10MB.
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

function Requirement({ active, text }: { active: boolean; text: string }) {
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
                    active ? 'text-foreground' : 'text-muted-foreground'
                }`}
            >
                {text}
            </span>
        </div>
    );
}

CreateVendor.layout = {
    breadcrumbs: [
        {
            title: 'Vendor Management',
            href: '/vendors',
        },
        {
            title: 'Add Vendor',
            href: createVendor(),
        },
    ],
};
