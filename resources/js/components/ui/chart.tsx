'use client';

import * as React from 'react';
import {
    ResponsiveContainer,
    Tooltip,
    type TooltipProps,
} from 'recharts';
import { cn } from '@/lib/utils';

export type ChartConfig = Record<
    string,
    {
        label?: string;
        color?: string;
        icon?: React.ComponentType<{ className?: string }>;
    }
>;

const ChartContext = React.createContext<{
    config: ChartConfig;
    configKeys: string[];
} | null>(null);

function useChart() {
    const context = React.useContext(ChartContext);
    if (!context) {
        throw new Error('useChart must be used within a ChartContainer');
    }
    return context;
}

interface ChartContainerProps extends React.ComponentProps<'div'> {
    config: ChartConfig;
    children: React.ReactNode;
}

const ChartContainer = React.forwardRef<HTMLDivElement, ChartContainerProps>(
    ({ id, className, config, children, ...props }, ref) => {
        const uniqueId = React.useId();
        const chartId = id ?? `chart-${uniqueId.replace(/:/g, '')}`;
        const configKeys = Object.keys(config);

        return (
            <ChartContext.Provider value={{ config, configKeys }}>
                <div
                    data-slot="chart-container"
                    ref={ref}
                    className={cn("w-full", className)}
                    {...props}
                >
                    <ResponsiveContainer width="100%" height="100%">
                        {children}
                    </ResponsiveContainer>
                </div>
            </ChartContext.Provider>
        );
    }
);
ChartContainer.displayName = 'ChartContainer';

interface ChartTooltipContentProps
    extends TooltipProps<number, string>,
        React.ComponentProps<'div'> {
    hideLabel?: boolean;
    hideIndicator?: boolean;
    indicator?: 'line' | 'dot' | 'dashed';
    nameKey?: string;
    labelKey?: string;
}

function ChartTooltipContent(componentProps: ChartTooltipContentProps) {
    const {
        active,
        payload,
        label,
        className,
        hideLabel = false,
        hideIndicator = false,
        indicator = 'dot',
        labelKey,
        nameKey,
        ...props
    } = componentProps ?? {};

    const { config } = useChart();

    if (componentProps == null || !active || !Array.isArray(payload) || payload.length === 0) {
        return null;
    }

    const first = payload[0];
    const nestLabel = labelKey && first ? (first.payload?.[labelKey] ?? label) : label;

    return (
        <div
            data-slot="chart-tooltip-content"
            className={cn(
                'rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-sm shadow-md',
                className
            )}
            {...props}
        >
            {!hideLabel && nestLabel ? (
                <div className="mb-1.5 font-medium">{String(nestLabel)}</div>
            ) : null}
            <div className="flex flex-col gap-1.5">
                {payload.filter(Boolean).map((item) => {
                    const key = nameKey ? (item?.payload?.[nameKey] ?? item?.name) : item?.name;
                    const itemConfig = config[key as string];
                    const color = item?.color ?? itemConfig?.color;

                    return (
                        <div
                            key={(item?.dataKey as string) ?? String(key)}
                            className="flex items-center gap-2 [&>svg]:size-2.5 [&>svg]:shrink-0"
                        >
                            {!hideIndicator ? (
                                <div
                                    className="shrink-0 rounded-[2px] border-2 border-current bg-current"
                                    style={{
                                        borderStyle: indicator === 'dashed' ? 'dashed' : 'solid',
                                        borderRadius: indicator === 'dot' ? '9999px' : '2px',
                                        backgroundColor: color,
                                        borderColor: color,
                                    }}
                                />
                            ) : null}
                            <span className="text-muted-foreground">
                                {itemConfig?.label ?? key}:
                            </span>
                            <span className="font-medium tabular-nums">
                                {item?.value != null && typeof item?.value === 'number'
                                    ? item.value.toLocaleString()
                                    : item?.value}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function ChartTooltip(props: TooltipProps<number, string>) {
    return (
        <Tooltip
            content={<ChartTooltipContent {...(props as ChartTooltipContentProps)} />}
            {...props}
        />
    );
}

export {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    useChart,
};
