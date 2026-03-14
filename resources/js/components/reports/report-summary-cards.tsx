import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export interface SummaryCardItem {
    label: string;
    value: string | number;
    helper?: string;
}

export function ReportSummaryCards({ items }: { items: SummaryCardItem[] }) {
    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {items.map((item) => (
                <Card key={item.label}>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">{item.label}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-semibold">{item.value}</div>
                        {item.helper ? (
                            <p className="mt-1 text-xs text-muted-foreground">{item.helper}</p>
                        ) : null}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
