import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { toastSuccess, toastError } from '@/lib/toast';
import { createRefund } from '@/services/payment.service';
import type { Payment } from '@/types/entities';

function formatCurrency(value: string): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value));
}

interface RefundCreateDialogProps {
    payment: Payment;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function RefundCreateDialog({ payment, open, onOpenChange, onSuccess }: RefundCreateDialogProps) {
    const maxAmount = Number(payment.amount);
    const [amount, setAmount] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        const value = amount.trim() ? parseFloat(amount) : null;

        if (value != null && (Number.isNaN(value) || value <= 0 || value > maxAmount)) {
            setError(`El monto debe estar entre 0.01 y ${maxAmount.toFixed(2)}`);

            return;
        }

        setSubmitting(true);

        try {
            await createRefund(payment.id, value != null ? { amount: value } : undefined);
            toastSuccess('Reembolso creado correctamente');
            onOpenChange(false);
            setAmount('');
            onSuccess?.();
        } catch (err) {
            toastError(err instanceof Error ? err.message : 'Error al crear reembolso');
        } finally {
            setSubmitting(false);
        }
    };

    const canRefund = payment.status === 'approved' && maxAmount > 0;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Crear reembolso</DialogTitle>
                    <DialogDescription>
                        Reembolso para el pago #{payment.id}. Monto máximo: {formatCurrency(payment.amount)}.
                        Deja el monto vacío para reembolsar el total.
                    </DialogDescription>
                </DialogHeader>
                {!canRefund ? (
                    <p className="text-sm text-muted-foreground py-4">
                        Este pago no puede ser reembolsado (estado: {payment.status}).
                    </p>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Field>
                            <FieldLabel>Monto (opcional)</FieldLabel>
                            <Input
                                type="number"
                                step="0.01"
                                min="0.01"
                                max={maxAmount}
                                placeholder={formatCurrency(payment.amount)}
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                            <p className="text-muted-foreground text-xs mt-1">
                                Vacío = reembolso total
                            </p>
                        </Field>
                        {error && <p className="text-destructive text-sm">{error}</p>}
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Procesando...' : 'Confirmar reembolso'}
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
