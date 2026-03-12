'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

function InputGroup({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="input-group"
            className={cn(
                'flex h-9 w-full items-center overflow-hidden rounded-md border border-input bg-transparent shadow-xs',
                'focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]',
                'has-disabled:cursor-not-allowed has-disabled:opacity-50',
                className
            )}
            {...props}
        />
    );
}

function InputGroupLeftAddon({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="input-group-left"
            className={cn(
                'flex items-center border-input bg-muted/50 px-3 text-muted-foreground text-sm [&:not(:last-child)]:border-r',
                className
            )}
            {...props}
        />
    );
}

function InputGroupRightAddon({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="input-group-right"
            className={cn(
                'flex items-center border-input bg-muted/50 px-3 text-muted-foreground text-sm not-first:border-l',
                className
            )}
            {...props}
        />
    );
}

export { InputGroup, InputGroupLeftAddon, InputGroupRightAddon };
