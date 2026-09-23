import { zodResolver } from '@hookform/resolvers/zod';
import { CreditCard, Info, ShieldCheck } from 'lucide-react';
import { useEffect } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import type { Control, FieldErrors, UseFormRegister, UseFormSetValue } from 'react-hook-form';
import { z } from 'zod';
import { ModuleCheckboxField, ModuleField } from '@/components/modules/module-fields';
import { ModuleForm, ModuleFormActions, ModuleFormSection, ModulePageIntro } from '@/components/modules/module-form';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { CompanyPaymentGateway, PaymentGateway } from '@/types/entities';

export const companyPaymentGatewaySchema = z.object({
    payment_gateway_id: z.number().min(1, 'Seleccione una pasarela'),
    environment: z.enum(['sandbox', 'production']),
    public_key: z.string().trim().max(500).optional().or(z.literal('')),
    secret_key: z.string().trim().optional().or(z.literal('')),
    access_token: z.string().trim().optional().or(z.literal('')),
    api_key: z.string().trim().max(500).optional().or(z.literal('')),
    merchant_code: z.string().trim().max(100).optional().or(z.literal('')),
    hash_key: z.string().trim().optional().or(z.literal('')),
    webhook_secret: z.string().trim().optional().or(z.literal('')),
    webhook_url: z.string().trim().url('Debe ser una URL valida').optional().or(z.literal('')),
    culqi_integration_mode: z.literal('checkout'),
    culqi_currency: z.literal('PEN'),
    culqi_commerce_name: z.string().trim().max(120).optional().or(z.literal('')),
    culqi_rsa_id: z.string().trim().max(120).optional().or(z.literal('')),
    culqi_rsa_public_key: z.string().trim().optional().or(z.literal('')),
    culqi_success_url: z.string().trim().url('Debe ser una URL valida').optional().or(z.literal('')),
    culqi_pending_url: z.string().trim().url('Debe ser una URL valida').optional().or(z.literal('')),
    culqi_embed_checkout: z.boolean().optional(),
    culqi_appearance_menu_type: z.enum(['sidebar', 'sliderTop', 'select']).optional(),
    culqi_button_card_pay_text: z.string().trim().max(60).optional().or(z.literal('')),
    culqi_logo_url: z.string().trim().url('Debe ser una URL valida').optional().or(z.literal('')),
    culqi_show_culqi_logo: z.boolean().optional(),
    culqi_show_banner: z.boolean().optional(),
    culqi_show_tool_bar_amount: z.boolean().optional(),
    culqi_show_email: z.boolean().optional(),
    culqi_enable_cards: z.boolean().optional(),
    culqi_enable_yape: z.boolean().optional(),
    culqi_enable_pagoefectivo: z.boolean().optional(),
    culqi_installments_enabled: z.boolean().optional(),
    culqi_installments_max: z.coerce.number().min(0).max(36).optional(),
    is_enabled: z.boolean().optional(),
    is_default: z.boolean().optional(),
});

export type CompanyPaymentGatewayFormValues = z.infer<typeof companyPaymentGatewaySchema>;

export const companyPaymentGatewayResolver = zodResolver(companyPaymentGatewaySchema);

export function getDefaultCompanyPaymentGatewayValues(): CompanyPaymentGatewayFormValues {
    return {
        payment_gateway_id: 0,
        environment: 'sandbox',
        public_key: '',
        secret_key: '',
        access_token: '',
        api_key: '',
        merchant_code: '',
        hash_key: '',
        webhook_secret: '',
        webhook_url: '',
        culqi_integration_mode: 'checkout',
        culqi_currency: 'PEN',
        culqi_commerce_name: '',
        culqi_rsa_id: '',
        culqi_rsa_public_key: '',
        culqi_success_url: '',
        culqi_pending_url: '',
        culqi_embed_checkout: true,
        culqi_appearance_menu_type: 'sidebar',
        culqi_button_card_pay_text: '',
        culqi_logo_url: '',
        culqi_show_culqi_logo: true,
        culqi_show_banner: true,
        culqi_show_tool_bar_amount: true,
        culqi_show_email: true,
        culqi_enable_cards: true,
        culqi_enable_yape: true,
        culqi_enable_pagoefectivo: true,
        culqi_installments_enabled: false,
        culqi_installments_max: 0,
        is_enabled: true,
        is_default: false,
    };
}

export function mapCompanyPaymentGatewayToFormValues(config: CompanyPaymentGateway): CompanyPaymentGatewayFormValues {
    const extraConfig = config.extra_config ?? {};
    const paymentMethods = Array.isArray(extraConfig.payment_methods) ? extraConfig.payment_methods : [];

    return {
        ...getDefaultCompanyPaymentGatewayValues(),
        payment_gateway_id: config.payment_gateway_id,
        environment: config.environment as CompanyPaymentGatewayFormValues['environment'],
        public_key: config.public_key ?? '',
        merchant_code: config.merchant_code ?? '',
        webhook_secret: config.webhook_secret ?? '',
        webhook_url: config.webhook_url ?? '',
        culqi_commerce_name: extraConfig.commerce_name ?? '',
        culqi_rsa_id: extraConfig.rsa_id ?? '',
        culqi_success_url: extraConfig.success_url ?? '',
        culqi_pending_url: extraConfig.pending_url ?? '',
        culqi_embed_checkout: extraConfig.embed_checkout ?? true,
        culqi_appearance_menu_type: extraConfig.appearance?.menu_type ?? 'sidebar',
        culqi_button_card_pay_text: extraConfig.appearance?.button_card_pay_text ?? '',
        culqi_logo_url: extraConfig.appearance?.logo_url ?? '',
        culqi_show_culqi_logo: extraConfig.appearance?.show_culqi_logo ?? true,
        culqi_show_banner: extraConfig.appearance?.show_banner ?? true,
        culqi_show_tool_bar_amount: extraConfig.appearance?.show_tool_bar_amount ?? true,
        culqi_show_email: extraConfig.appearance?.show_email ?? true,
        culqi_enable_cards: paymentMethods.includes('cards'),
        culqi_enable_yape: paymentMethods.includes('yape'),
        culqi_enable_pagoefectivo: paymentMethods.includes('pagoefectivo'),
        culqi_installments_enabled: extraConfig.installments_enabled ?? false,
        culqi_installments_max: extraConfig.installments_max ?? 0,
        is_enabled: config.is_enabled,
        is_default: config.is_default,
    };
}

export function buildCompanyPaymentGatewayPayload(
    values: CompanyPaymentGatewayFormValues,
    gatewayCode: string | null,
    mode: 'create' | 'edit',
): Record<string, unknown> {
    const payload: Record<string, unknown> = {
        environment: values.environment,
        public_key: values.public_key || undefined,
        secret_key: values.secret_key || undefined,
        access_token: values.access_token || undefined,
        api_key: values.api_key || undefined,
        merchant_code: values.merchant_code || undefined,
        hash_key: values.hash_key || undefined,
        webhook_secret: values.webhook_secret || undefined,
        webhook_url: values.webhook_url || undefined,
        is_enabled: values.is_enabled ?? true,
        is_default: values.is_default ?? false,
    };

    if (mode === 'create') {
        payload.payment_gateway_id = values.payment_gateway_id;
    }

    if (gatewayCode === 'culqi') {
        payload.extra_config = {
            integration_mode: values.culqi_integration_mode,
            currency: values.culqi_currency,
            payment_methods: [
                values.culqi_enable_cards ? 'cards' : null,
                values.culqi_enable_yape ? 'yape' : null,
                values.culqi_enable_pagoefectivo ? 'pagoefectivo' : null,
            ].filter((value): value is string => value !== null),
            installments_enabled: values.culqi_installments_enabled ?? false,
            installments_max: values.culqi_installments_enabled ? values.culqi_installments_max ?? 0 : 0,
            commerce_name: values.culqi_commerce_name || undefined,
            success_url: values.culqi_success_url || undefined,
            pending_url: values.culqi_pending_url || undefined,
            rsa_id: values.culqi_rsa_id || undefined,
            rsa_public_key: values.culqi_rsa_public_key || undefined,
            embed_checkout: values.culqi_embed_checkout ?? true,
            appearance: {
                theme: 'default',
                menu_type: values.culqi_appearance_menu_type ?? 'sidebar',
                button_card_pay_text: values.culqi_button_card_pay_text || undefined,
                logo_url: values.culqi_logo_url || undefined,
                show_culqi_logo: values.culqi_show_culqi_logo ?? true,
                show_banner: values.culqi_show_banner ?? true,
                show_tool_bar_amount: values.culqi_show_tool_bar_amount ?? true,
                show_email: values.culqi_show_email ?? true,
            },
        };
    }

    return payload;
}

type CompanyPaymentGatewayFormProps = {
    mode: 'create' | 'edit';
    control: Control<CompanyPaymentGatewayFormValues>;
    register: UseFormRegister<CompanyPaymentGatewayFormValues>;
    setValue: UseFormSetValue<CompanyPaymentGatewayFormValues>;
    errors: FieldErrors<CompanyPaymentGatewayFormValues>;
    gateways: PaymentGateway[];
    selectedGateway: PaymentGateway | null;
    isSubmitting: boolean;
};

const environments = [
    { value: 'sandbox', label: 'Sandbox' },
    { value: 'production', label: 'Produccion' },
];

function getCredentialHints(gatewayCode: string | null) {
    if (gatewayCode === 'culqi') {
        return [
            'Public key para el modal checkout.',
            'Secret key para ordenes, charges y consultas backend.',
            'RSA y webhooks alineados con la configuracion de Culqi.',
        ];
    }

    if (gatewayCode === 'mercadopago') {
        return [
            'Access token para preferencias, Bricks y Yape.',
            'Public key del mismo entorno para el formulario embebido.',
        ];
    }

    if (gatewayCode === 'izipay') {
        return [
            'Merchant code, API key y hash key deben corresponder al mismo entorno.',
            'Public key es la key RSA que el formulario de Izipay usa en el navegador.',
        ];
    }

    return [];
}

export function CompanyPaymentGatewayForm({
    mode,
    control,
    register,
    setValue,
    errors,
    gateways,
    selectedGateway,
    isSubmitting,
}: CompanyPaymentGatewayFormProps) {
    const selectedGatewayId = useWatch({
        control,
        name: 'payment_gateway_id',
    });
    const watchedGateway = mode === 'create'
        ? gateways.find((gateway) => gateway.id === selectedGatewayId) ?? null
        : selectedGateway;
    const gateway = selectedGateway ?? watchedGateway;
    const gatewayCode = gateway?.code ?? null;
    const isCulqi = gatewayCode === 'culqi';
    const webhookUrl = useWatch({ control, name: 'webhook_url' });
    const webhookHint = gatewayCode
        ? (typeof window !== 'undefined'
            ? `${window.location.origin}/api/v1/webhooks/${gatewayCode}`
            : `/api/v1/webhooks/${gatewayCode}`)
        : '';

    useEffect(() => {
        if (!gatewayCode || !webhookHint) {
            return;
        }

        if (!webhookUrl || webhookUrl.includes('/api/v1/public/webhooks/')) {
            setValue('webhook_url', webhookHint, { shouldDirty: true });
        }
    }, [gatewayCode, setValue, webhookHint, webhookUrl]);

    return (
        <>
            <ModulePageIntro
                eyebrow="Pasarelas"
                title={mode === 'create' ? 'Nueva configuracion de pasarela' : 'Editar configuracion de pasarela'}
                description="Una configuracion coherente entre backend y panel evita errores de cobro, webhooks y storefront."
            />
            <ModuleForm
                title="Configuracion empresarial"
                description="Define credenciales, entorno, webhooks y comportamiento operativo con el mismo criterio en todas las vistas."
            >
                <ModuleFormSection title="Proveedor" description="Selecciona la pasarela y el entorno operativo.">
                    <div className="grid gap-4 md:grid-cols-2">
                        {mode === 'create' ? (
                            <ModuleField label="Pasarela" required error={errors.payment_gateway_id?.message}>
                                <Controller
                                    name="payment_gateway_id"
                                    control={control}
                                    render={({ field }) => (
                                        <Select value={field.value ? String(field.value) : ''} onValueChange={(value) => field.onChange(Number(value))}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Seleccionar pasarela" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {gateways.map((gatewayOption) => (
                                                    <SelectItem key={gatewayOption.id} value={String(gatewayOption.id)}>
                                                        {gatewayOption.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </ModuleField>
                        ) : (
                            <ModuleField label="Pasarela">
                                <Input value={gateway?.name ?? 'Pasarela'} readOnly />
                            </ModuleField>
                        )}
                        <ModuleField label="Entorno" required error={errors.environment?.message}>
                            <Controller
                                name="environment"
                                control={control}
                                render={({ field }) => (
                                    <Select value={field.value} onValueChange={field.onChange}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {environments.map((environment) => (
                                                <SelectItem key={environment.value} value={environment.value}>
                                                    {environment.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </ModuleField>
                    </div>
                    {gateway ? (
                        <div className="rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground">
                            <div className="mb-2 flex items-center gap-2 font-medium text-foreground">
                                <CreditCard className="h-4 w-4" />
                                {gateway.name}
                                <Badge variant="secondary" className="uppercase">
                                    {gateway.code}
                                </Badge>
                            </div>
                            {gateway.description ? <p>{gateway.description}</p> : null}
                            {getCredentialHints(gateway.code).length > 0 ? (
                                <div className="mt-3 space-y-1 text-xs">
                                    {getCredentialHints(gateway.code).map((hint) => (
                                        <p key={hint}>{hint}</p>
                                    ))}
                                </div>
                            ) : null}
                        </div>
                    ) : null}
                </ModuleFormSection>

                <ModuleFormSection title="Credenciales y webhook" description="Los mismos campos se administran igual en crear, editar y detalle.">
                    <div className="grid gap-4 md:grid-cols-2">
                        <ModuleField label={gatewayCode === 'izipay' ? 'Public key / key RSA' : 'Public key'} htmlFor="public_key" error={errors.public_key?.message}>
                            <Input id="public_key" {...register('public_key')} />
                        </ModuleField>
                        <ModuleField label="Secret key" htmlFor="secret_key" error={errors.secret_key?.message}>
                            <Input id="secret_key" {...register('secret_key')} placeholder={mode === 'edit' ? 'Dejar vacio para conservar' : ''} />
                        </ModuleField>
                        <ModuleField label="Access token" htmlFor="access_token" error={errors.access_token?.message}>
                            <Input id="access_token" {...register('access_token')} placeholder={mode === 'edit' ? 'Dejar vacio para conservar' : ''} />
                        </ModuleField>
                        <ModuleField label="API key" htmlFor="api_key" error={errors.api_key?.message}>
                            <Input id="api_key" {...register('api_key')} placeholder={mode === 'edit' ? 'Dejar vacio para conservar' : ''} />
                        </ModuleField>
                        <ModuleField label="Merchant code" htmlFor="merchant_code" error={errors.merchant_code?.message}>
                            <Input id="merchant_code" {...register('merchant_code')} />
                        </ModuleField>
                        <ModuleField label="Hash key" htmlFor="hash_key" error={errors.hash_key?.message}>
                            <Input id="hash_key" {...register('hash_key')} placeholder={mode === 'edit' ? 'Dejar vacio para conservar' : ''} />
                        </ModuleField>
                        <ModuleField label="Webhook secret" htmlFor="webhook_secret" error={errors.webhook_secret?.message}>
                            <Input id="webhook_secret" {...register('webhook_secret')} placeholder={mode === 'edit' ? 'Dejar vacio para conservar' : ''} />
                        </ModuleField>
                        <div className="md:col-span-2">
                            <ModuleField label="Webhook URL" htmlFor="webhook_url" error={errors.webhook_url?.message}>
                                <Input id="webhook_url" {...register('webhook_url')} placeholder={webhookHint || 'https://api.tienda.com/webhooks/pagos'} />
                            </ModuleField>
                            {webhookHint ? (
                                <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                                    <Info className="h-3.5 w-3.5" />
                                    Endpoint sugerido: {webhookHint}
                                </p>
                            ) : null}
                        </div>
                    </div>
                </ModuleFormSection>

                {isCulqi ? (
                    <ModuleFormSection
                        title="Configuracion Culqi Checkout"
                        description="Parametros visibles y consistentes para el checkout hospedado y su confirmacion por webhook."
                    >
                        <div className="grid gap-4 md:grid-cols-2">
                            <ModuleField label="Modalidad">
                                <Input value="checkout" readOnly />
                            </ModuleField>
                            <ModuleField label="Moneda">
                                <Input value="PEN" readOnly />
                            </ModuleField>
                            <ModuleField label="Nombre del comercio" htmlFor="culqi_commerce_name" error={errors.culqi_commerce_name?.message}>
                                <Input id="culqi_commerce_name" {...register('culqi_commerce_name')} placeholder="Mi tienda" />
                            </ModuleField>
                            <ModuleField label="RSA ID" htmlFor="culqi_rsa_id" error={errors.culqi_rsa_id?.message}>
                                <Input id="culqi_rsa_id" {...register('culqi_rsa_id')} placeholder="rsa_live_xxx" />
                            </ModuleField>
                            <div className="md:col-span-2">
                                <ModuleField label="RSA public key" htmlFor="culqi_rsa_public_key" error={errors.culqi_rsa_public_key?.message}>
                                    <Textarea
                                        id="culqi_rsa_public_key"
                                        rows={4}
                                        {...register('culqi_rsa_public_key')}
                                        placeholder={mode === 'edit' ? 'Pega una nueva clave solo si deseas reemplazarla' : '-----BEGIN PUBLIC KEY-----'}
                                    />
                                </ModuleField>
                            </div>
                            <ModuleField label="Success URL" htmlFor="culqi_success_url" error={errors.culqi_success_url?.message}>
                                <Input id="culqi_success_url" {...register('culqi_success_url')} placeholder={typeof window !== 'undefined' ? `${window.location.origin}/tienda/checkout` : '/tienda/checkout'} />
                            </ModuleField>
                            <ModuleField label="Pending URL" htmlFor="culqi_pending_url" error={errors.culqi_pending_url?.message}>
                                <Input id="culqi_pending_url" {...register('culqi_pending_url')} placeholder={typeof window !== 'undefined' ? `${window.location.origin}/tienda/pedidos` : '/tienda/pedidos'} />
                            </ModuleField>
                        </div>
                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                            <Controller
                                name="culqi_enable_cards"
                                control={control}
                                render={({ field }) => (
                                    <ModuleCheckboxField
                                        id="culqi_enable_cards"
                                        label="Tarjetas"
                                        description="Cobro por token y charge."
                                        checked={field.value ?? true}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                            <Controller
                                name="culqi_enable_yape"
                                control={control}
                                render={({ field }) => (
                                    <ModuleCheckboxField
                                        id="culqi_enable_yape"
                                        label="Yape"
                                        description="Flujo integrado dentro del checkout."
                                        checked={field.value ?? true}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                            <Controller
                                name="culqi_enable_pagoefectivo"
                                control={control}
                                render={({ field }) => (
                                    <ModuleCheckboxField
                                        id="culqi_enable_pagoefectivo"
                                        label="PagoEfectivo"
                                        description="Canales asincronos y agentes."
                                        checked={field.value ?? true}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                            <Controller
                                name="culqi_installments_enabled"
                                control={control}
                                render={({ field }) => (
                                    <ModuleCheckboxField
                                        id="culqi_installments_enabled"
                                        label="Cuotas"
                                        description="Solo si Culqi lo soporta para tu comercio."
                                        checked={field.value ?? false}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                            <ModuleField label="Maximo cuotas" htmlFor="culqi_installments_max" error={errors.culqi_installments_max?.message}>
                                <Input id="culqi_installments_max" type="number" min={0} max={36} {...register('culqi_installments_max', { valueAsNumber: true })} />
                            </ModuleField>
                        </div>
                        <div className="mt-6 rounded-2xl border border-slate-200 p-4">
                            <p className="text-sm font-semibold text-foreground">Experiencia en storefront</p>
                            <div className="mt-4 grid gap-4 md:grid-cols-2">
                                <Controller
                                    name="culqi_embed_checkout"
                                    control={control}
                                    render={({ field }) => (
                                        <ModuleCheckboxField
                                            id="culqi_embed_checkout"
                                            label="Formulario embebido"
                                            description="Renderiza el checkout dentro del pedido pendiente en vez de abrir solo un modal."
                                            checked={field.value ?? true}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                                <ModuleField label="Tipo de menu" htmlFor="culqi_appearance_menu_type" error={errors.culqi_appearance_menu_type?.message}>
                                    <Controller
                                        name="culqi_appearance_menu_type"
                                        control={control}
                                        render={({ field }) => (
                                            <Select value={field.value ?? 'sidebar'} onValueChange={field.onChange}>
                                                <SelectTrigger id="culqi_appearance_menu_type">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="sidebar">Sidebar</SelectItem>
                                                    <SelectItem value="sliderTop">Slider superior</SelectItem>
                                                    <SelectItem value="select">Selector compacto</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </ModuleField>
                                <ModuleField label="Texto boton tarjeta" htmlFor="culqi_button_card_pay_text" error={errors.culqi_button_card_pay_text?.message}>
                                    <Input id="culqi_button_card_pay_text" {...register('culqi_button_card_pay_text')} placeholder="Pagar ahora" />
                                </ModuleField>
                                <ModuleField label="Logo checkout" htmlFor="culqi_logo_url" error={errors.culqi_logo_url?.message}>
                                    <Input id="culqi_logo_url" {...register('culqi_logo_url')} placeholder="https://..." />
                                </ModuleField>
                            </div>
                            <div className="mt-4 grid gap-4 md:grid-cols-2">
                                <Controller
                                    name="culqi_show_culqi_logo"
                                    control={control}
                                    render={({ field }) => (
                                        <ModuleCheckboxField
                                            id="culqi_show_culqi_logo"
                                            label="Mostrar logo Culqi"
                                            description="Mantiene branding del proveedor dentro del formulario."
                                            checked={field.value ?? true}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                                <Controller
                                    name="culqi_show_banner"
                                    control={control}
                                    render={({ field }) => (
                                        <ModuleCheckboxField
                                            id="culqi_show_banner"
                                            label="Mostrar banner"
                                            description="Activa el banner superior del custom checkout."
                                            checked={field.value ?? true}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                                <Controller
                                    name="culqi_show_tool_bar_amount"
                                    control={control}
                                    render={({ field }) => (
                                        <ModuleCheckboxField
                                            id="culqi_show_tool_bar_amount"
                                            label="Mostrar monto"
                                            description="Muestra el total dentro de la barra superior del formulario."
                                            checked={field.value ?? true}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                                <Controller
                                    name="culqi_show_email"
                                    control={control}
                                    render={({ field }) => (
                                        <ModuleCheckboxField
                                            id="culqi_show_email"
                                            label="Mostrar email"
                                            description="Prellena y expone el correo del cliente en el checkout."
                                            checked={field.value ?? true}
                                            onCheckedChange={field.onChange}
                                        />
                                    )}
                                />
                            </div>
                        </div>
                        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                            <div className="mb-1 flex items-center gap-2 font-medium">
                                <ShieldCheck className="h-4 w-4" />
                                Recomendacion
                            </div>
                            Mantener una sola configuracion Culqi habilitada por empresa evita conflictos entre intents, webhooks y storefront.
                        </div>
                    </ModuleFormSection>
                ) : null}

                <ModuleFormSection title="Estado y uso" description="Al habilitar una configuracion, el backend deshabilita las demas por empresa.">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Controller
                            name="is_enabled"
                            control={control}
                            render={({ field }) => (
                                <ModuleCheckboxField
                                    id="is_enabled"
                                    label="Pasarela habilitada"
                                    description="Disponible para intents, checkout y cobros."
                                    checked={field.value ?? true}
                                    onCheckedChange={field.onChange}
                                />
                            )}
                        />
                        <Controller
                            name="is_default"
                            control={control}
                            render={({ field }) => (
                                <ModuleCheckboxField
                                    id="is_default"
                                    label="Pasarela por defecto"
                                    description="Se toma como opcion inicial para la empresa."
                                    checked={field.value ?? false}
                                    onCheckedChange={field.onChange}
                                />
                            )}
                        />
                    </div>
                </ModuleFormSection>

                <ModuleFormActions
                    cancelHref="/company-payment-gateways"
                    submitLabel={mode === 'create' ? 'Guardar configuracion' : 'Guardar cambios'}
                    submittingLabel={mode === 'create' ? 'Guardando configuracion...' : 'Guardando cambios...'}
                    isSubmitting={isSubmitting}
                />
            </ModuleForm>
        </>
    );
}
