import { Button } from '@/components/ui/button';

export function ReportToolbar({
    children,
    onApply,
    onReset,
    onExportCsv,
    onExportPdf,
    loading = false,
}: {
    children: React.ReactNode;
    onApply: () => void;
    onReset: () => void;
    onExportCsv: () => void;
    onExportPdf: () => void;
    loading?: boolean;
}) {
    return (
        <div className="rounded-xl border bg-card p-4">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">{children}</div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button type="button" onClick={onApply} disabled={loading}>
                    Aplicar filtros
                </Button>
                <Button type="button" variant="outline" onClick={onReset} disabled={loading}>
                    Limpiar
                </Button>
                <div className="ml-auto flex gap-2">
                    <Button type="button" variant="outline" onClick={onExportCsv} disabled={loading}>
                        Exportar CSV
                    </Button>
                    <Button type="button" variant="outline" onClick={onExportPdf} disabled={loading}>
                        Exportar PDF
                    </Button>
                </div>
            </div>
        </div>
    );
}
