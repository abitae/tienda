import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface JsonViewerCardProps {
    title: string;
    data: Record<string, unknown> | unknown[] | null | undefined;
    className?: string;
    defaultExpanded?: boolean;
}

function formatJson(value: unknown): string {
    try {
        if (value === null || value === undefined) {
return '—';
}

        if (typeof value === 'object') {
return JSON.stringify(value, null, 2);
}

        return String(value);
    } catch {
        return String(value);
    }
}

export function JsonViewerCard({ title, data, className }: JsonViewerCardProps) {
    const isEmpty = data == null || (typeof data === 'object' && Object.keys(data).length === 0);
    const raw = formatJson(data);

    return (
        <Card className={cn(className)}>
            <CardHeader className="py-3">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
                {isEmpty ? (
                    <p className="text-sm text-muted-foreground">Sin datos</p>
                ) : (
                    <pre className="overflow-auto rounded-md border bg-muted/50 p-3 text-xs font-mono leading-relaxed">
                        {raw}
                    </pre>
                )}
            </CardContent>
        </Card>
    );
}
