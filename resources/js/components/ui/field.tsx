'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

const fieldVariants = cva('group/field', {
    variants: {
        orientation: {
            vertical: 'flex flex-col gap-2',
            horizontal: 'flex flex-row items-center gap-2',
        },
    },
    defaultVariants: {
        orientation: 'vertical',
    },
});

function Field({
    className,
    orientation = 'vertical',
    ...props
}: React.ComponentProps<'div'> & VariantProps<typeof fieldVariants>) {
    return (
        <div
            data-slot="field"
            className={cn(fieldVariants({ orientation }), className)}
            {...props}
        />
    );
}

function FieldLabel({
    className,
    ...props
}: React.ComponentProps<typeof Label>) {
    return (
        <Label
            data-slot="field-label"
            className={cn(className)}
            {...props}
        />
    );
}

function FieldDescription({
    className,
    ...props
}: React.ComponentProps<'p'>) {
    return (
        <p
            data-slot="field-description"
            className={cn('text-muted-foreground text-sm', className)}
            {...props}
        />
    );
}

function FieldError({
    className,
    ...props
}: React.ComponentProps<'p'>) {
    return (
        <p
            data-slot="field-error"
            className={cn('text-destructive text-sm', className)}
            {...props}
        />
    );
}

function FieldGroup({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="field-group"
            className={cn('flex flex-col gap-4', className)}
            {...props}
        />
    );
}

function FieldSet({
    className,
    ...props
}: React.ComponentProps<'fieldset'>) {
    return (
        <fieldset
            data-slot="field-set"
            className={cn('flex flex-col gap-4 disabled:opacity-50', className)}
            {...props}
        />
    );
}

const fieldLegendVariants = cva('', {
    variants: {
        variant: {
            legend: 'text-base font-medium',
            label: 'text-sm font-medium',
        },
    },
    defaultVariants: {
        variant: 'legend',
    },
});

function FieldLegend({
    className,
    variant,
    ...props
}: React.ComponentProps<'legend'> & VariantProps<typeof fieldLegendVariants>) {
    return (
        <legend
            data-slot="field-legend"
            className={cn(fieldLegendVariants({ variant }), className)}
            {...props}
        />
    );
}

function FieldSeparator(props: React.ComponentProps<typeof Separator>) {
    return (
        <Separator
            data-slot="field-separator"
            orientation="horizontal"
            {...props}
        />
    );
}

function FieldContent({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="field-content"
            className={cn('flex flex-col gap-1.5', className)}
            {...props}
        />
    );
}

function FieldTitle({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="field-title"
            className={cn('text-sm font-medium leading-none', className)}
            {...props}
        />
    );
}

export {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet,
    FieldTitle,
};
