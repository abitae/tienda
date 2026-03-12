'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

function ButtonGroup({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="button-group"
            role="group"
            className={cn(
                'inline-flex rounded-md shadow-xs [&>*]:rounded-none [&>*:first-child]:rounded-s-md [&>*:last-child]:rounded-e-md [&>*:not(:first-child)]:-ml-px',
                className
            )}
            {...props}
        />
    );
}

export { ButtonGroup };
