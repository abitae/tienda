import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ModuleFormProps {
    title: string;
    description: string;
    children: ReactNode;
    className?: string;
}

export function ModuleForm({
    title,
    description,
    children,
    className,
}: ModuleFormProps) {
    return (
        <Card className={cn('border-border/70 shadow-sm', className)}>
            <CardHeader className="border-b bg-muted/20">
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8 pt-6">{children}</CardContent>
        </Card>
    );
}

interface ModuleFormSectionProps {
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
}

export function ModuleFormSection({
    title,
    description,
    children,
    className,
}: ModuleFormSectionProps) {
    return (
        <section className={cn('space-y-4', className)}>
            <div className="space-y-1">
                <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {title}
                </h2>
                {description ? (
                    <p className="text-sm text-muted-foreground">{description}</p>
                ) : null}
            </div>
            {children}
        </section>
    );
}

interface ModuleFormActionsProps {
    cancelHref: string;
    cancelLabel?: string;
    submitLabel: string;
    submittingLabel: string;
    isSubmitting: boolean;
}

export function ModuleFormActions({
    cancelHref,
    cancelLabel = 'Cancelar',
    submitLabel,
    submittingLabel,
    isSubmitting,
}: ModuleFormActionsProps) {
    return (
        <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" asChild>
                <Link href={cancelHref}>{cancelLabel}</Link>
            </Button>
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? submittingLabel : submitLabel}
            </Button>
        </div>
    );
}

interface ModulePageIntroProps {
    eyebrow: string;
    title: string;
    description: string;
}

export function ModulePageIntro({
    eyebrow,
    title,
    description,
}: ModulePageIntroProps) {
    return (
        <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {eyebrow}
            </p>
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                <p className="max-w-3xl text-sm text-muted-foreground">{description}</p>
            </div>
        </div>
    );
}
