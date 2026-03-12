import * as React from 'react';
import { cn } from '@/lib/utils';

function Item({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="item"
            className={cn(
                'flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none',
                'data-disabled:pointer-events-none data-disabled:opacity-50',
                'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
                className
            )}
            {...props}
        />
    );
}

export { Item };
