import type { ReactNode } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '@/components/ui/field';

interface ModuleFieldProps {
    label: string;
    htmlFor?: string;
    error?: string;
    description?: string;
    required?: boolean;
    children: ReactNode;
    className?: string;
}

export function ModuleField({
    label,
    htmlFor,
    error,
    description,
    required,
    children,
    className,
}: ModuleFieldProps) {
    return (
        <Field className={className}>
            <FieldLabel htmlFor={htmlFor}>
                {label}
                {required ? ' *' : ''}
            </FieldLabel>
            <FieldContent>
                {children}
                {description ? <FieldDescription>{description}</FieldDescription> : null}
                {error ? <FieldError>{error}</FieldError> : null}
            </FieldContent>
        </Field>
    );
}

interface ModuleCheckboxFieldProps {
    id: string;
    label: string;
    description?: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
}

export function ModuleCheckboxField({
    id,
    label,
    description,
    checked,
    onCheckedChange,
}: ModuleCheckboxFieldProps) {
    return (
        <Field orientation="horizontal" className="items-start gap-3 rounded-lg border p-4">
            <Checkbox
                id={id}
                checked={checked}
                onCheckedChange={(value) => onCheckedChange(value === true)}
                className="mt-0.5"
            />
            <FieldContent>
                <FieldLabel htmlFor={id}>{label}</FieldLabel>
                {description ? <FieldDescription>{description}</FieldDescription> : null}
            </FieldContent>
        </Field>
    );
}
