'use client';

import * as React from 'react';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { ChevronsUpDownIcon } from 'lucide-react';

/** Combobox root: Popover + Command. Use ComboboxTrigger and ComboboxContent as children. */
function ComboboxRoot({
    children,
    ...props
}: React.ComponentProps<typeof Popover>) {
    return <Popover {...props}>{children}</Popover>;
}

function ComboboxTrigger({
    className,
    children,
    asChild = true,
    ...props
}: React.ComponentProps<typeof PopoverTrigger>) {
    return (
        <PopoverTrigger asChild={asChild} {...props}>
            {children ?? (
                <Button
                    variant="outline"
                    role="combobox"
                    className={cn('w-full justify-between font-normal', className)}
                >
                    Seleccionar...
                    <ChevronsUpDownIcon className="ml-2 size-4 shrink-0 opacity-50" />
                </Button>
            )}
        </PopoverTrigger>
    );
}

function ComboboxContent({
    className,
    children,
    ...props
}: React.ComponentProps<typeof PopoverContent>) {
    return (
        <PopoverContent className={cn('w-(--radix-popover-trigger-width) p-0', className)} {...props}>
            {children}
        </PopoverContent>
    );
}

/** Input used as combobox trigger (searchable). */
function ComboboxInput({
    className,
    ...props
}: React.ComponentProps<typeof Input>) {
    return <Input className={cn('h-9', className)} {...props} />;
}

export {
    ComboboxRoot,
    ComboboxTrigger,
    ComboboxContent,
    ComboboxInput,
    Command as ComboboxCommand,
    CommandInput as ComboboxCommandInput,
    CommandList as ComboboxCommandList,
    CommandEmpty as ComboboxCommandEmpty,
    CommandGroup as ComboboxCommandGroup,
    CommandItem as ComboboxCommandItem,
};
