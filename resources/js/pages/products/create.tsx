import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { toastSuccess, toastError } from '@/lib/toast';
import { fetchBrands } from '@/services/brand.service';
import { fetchCategories } from '@/services/category.service';
import { fetchCompanies } from '@/services/company.service';
import { uploadMedia } from '@/services/media-upload.service';
import { createProduct  } from '@/services/product.service';
import type {ProductFormData} from '@/services/product.service';
import { fetchTags } from '@/services/tag.service';
import type { BreadcrumbItem } from '@/types';
import type { Brand, Category, Tag, Company } from '@/types/entities';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Productos', href: '/products' },
    { title: 'Crear', href: '/products/create' },
];

const productSchema = z.object({
    company_id: z.number().min(0).optional(),
    category_id: z.number().nullable().optional(),
    name: z.string().min(1, 'Nombre requerido').max(255),
    sku: z.string().min(1, 'SKU requerido').max(100),
    short_description: z.string().max(500).optional().or(z.literal('')),
    description: z.string().optional().or(z.literal('')),
    barcode: z.string().max(100).optional().or(z.literal('')),
    brand_id: z.number().nullable().optional(),
    brand: z.string().max(255).optional().or(z.literal('')),
    price: z.coerce.number().min(0, 'Precio debe ser mayor o igual a 0'),
    sale_price: z.coerce.number().min(0).optional().nullable().or(z.literal('')),
    cost_price: z.coerce.number().min(0).optional().nullable().or(z.literal('')),
    tax_rate: z.coerce.number().min(0).max(100).optional().nullable().or(z.literal('')),
    status: z.enum(['draft', 'published', 'archived']).optional(),
    is_active: z.boolean().optional(),
    featured: z.boolean().optional(),
    track_stock: z.boolean().optional(),
    allow_backorders: z.boolean().optional(),
    requires_shipping: z.boolean().optional(),
    tag_ids: z.array(z.number()).optional(),
});

type ProductFormInput = z.input<typeof productSchema>;
type ProductFormValues = z.output<typeof productSchema>;

function toNum(v: unknown): number | null {
    if (v === '' || v === undefined || v === null) {
return null;
}

    const n = Number(v);

    return Number.isFinite(n) ? n : null;
}

export default function ProductsCreate() {
    const { props } = usePage<{ auth?: { user?: { company_id?: number | null } } }>();
    const authUser = props.auth?.user;
    const isSuperAdmin = authUser?.company_id == null;
    const [companies, setCompanies] = useState<Company[]>([]);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [tags, setTags] = useState<Tag[]>([]);
    const [imagesText, setImagesText] = useState('[\n  {\n    "image_path": "",\n    "alt_text": "",\n    "sort_order": 0,\n    "is_main": true\n  }\n]');
    const [uploadingImages, setUploadingImages] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<ProductFormInput, undefined, ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            company_id: authUser?.company_id ?? 0,
            category_id: null,
            name: '',
            sku: '',
            short_description: '',
            description: '',
            barcode: '',
            brand_id: null,
            brand: '',
            price: 0,
            sale_price: null,
            cost_price: null,
            tax_rate: null,
            status: 'draft',
            is_active: true,
            featured: false,
            track_stock: false,
            allow_backorders: false,
            requires_shipping: true,
            tag_ids: [],
        },
    });

    useEffect(() => {
        const load = async () => {
            try {
                const catRes = await fetchCategories({ per_page: 500 });
                const list = Array.isArray(catRes) ? catRes : catRes.data;
                setCategories(list);
            } catch {
                toastError('Error al cargar categorías');
            }

            try {
                const brandRes = await fetchBrands({ per_page: 500, active_only: true });
                setBrands(brandRes.data);
            } catch {
                toastError('Error al cargar marcas');
            }

            try {
                const tagList = await fetchTags({ per_page: 500 });
                setTags(Array.isArray(tagList) ? tagList : []);
            } catch {
                toastError('Error al cargar etiquetas');
            }

            if (isSuperAdmin) {
                fetchCompanies({ per_page: 500 })
                    .then((res) => setCompanies(res.data))
                    .catch(() => toastError('Error al cargar empresas'));
            } else if (authUser?.company_id) {
                setValue('company_id', authUser.company_id);
            }
        };
        load();
    }, [isSuperAdmin, authUser?.company_id, setValue]);

    async function appendUploadedImages(files: FileList | null) {
        if (!files || files.length === 0) {
            return;
        }

        setUploadingImages(true);

        try {
            const current = JSON.parse(imagesText) as Array<{ image_path?: string; alt_text?: string; sort_order?: number; is_main?: boolean }>;
            const uploaded = [];

            for (const file of Array.from(files)) {
                const media = await uploadMedia(file, 'products');
                uploaded.push({
                    image_path: media.path,
                    alt_text: file.name,
                    sort_order: current.length + uploaded.length,
                    is_main: current.length === 0 && uploaded.length === 0,
                });
            }

            setImagesText(JSON.stringify([...current, ...uploaded], null, 2));
            toastSuccess('Imagenes subidas correctamente.');
        } catch (error) {
            toastError(error instanceof Error ? error.message : 'No se pudieron subir las imagenes');
        } finally {
            setUploadingImages(false);
        }
    }

    async function onSubmit(values: ProductFormValues) {
        try {
            const payload: ProductFormData = {
                name: values.name,
                sku: values.sku,
                price: values.price,
                category_id: values.category_id ?? null,
                brand_id: values.brand_id ?? null,
                short_description: values.short_description || undefined,
                description: values.description || undefined,
                barcode: values.barcode || undefined,
                brand: values.brand || undefined,
                sale_price: toNum(values.sale_price),
                cost_price: toNum(values.cost_price),
                tax_rate: toNum(values.tax_rate),
                status: values.status ?? 'draft',
                is_active: values.is_active ?? true,
                featured: values.featured ?? false,
                track_stock: values.track_stock ?? false,
                allow_backorders: values.allow_backorders ?? false,
                requires_shipping: values.requires_shipping ?? true,
                tag_ids: values.tag_ids?.length ? values.tag_ids : undefined,
                images: JSON.parse(imagesText).filter((item: { image_path?: string }) => item.image_path),
            };

            if (isSuperAdmin && values.company_id) {
payload.company_id = values.company_id;
}

            const product = await createProduct(payload);
            toastSuccess('Producto creado correctamente.');
            router.visit(`/products/${product.id}`, { preserveScroll: true });
        } catch (e) {
            toastError(e instanceof Error ? e.message : 'Error al crear producto');
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nuevo producto" />
            <div className="p-4 max-w-2xl">
                <h1 className="text-xl font-semibold mb-4">Nuevo producto</h1>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Datos del producto</CardTitle>
                            <CardDescription>Información básica, precios y estado.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {isSuperAdmin && (
                                <div className="space-y-2">
                                    <Label>Empresa *</Label>
                                    <Controller
                                        name="company_id"
                                        control={control}
                                        render={({ field }) => (
                                            <Select
                                                value={field.value ? String(field.value) : ''}
                                                onValueChange={(v) => field.onChange(v ? Number(v) : 0)}
                                            >
                                                <SelectTrigger><SelectValue placeholder="Seleccione empresa" /></SelectTrigger>
                                                <SelectContent>
                                                    {companies.map((c) => (
                                                        <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                    {errors.company_id && <p className="text-sm text-destructive">{errors.company_id.message}</p>}
                                </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Nombre *</Label>
                                    <Input id="name" {...register('name')} placeholder="Ej. Camiseta básica" />
                                    {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="sku">SKU *</Label>
                                    <Input id="sku" {...register('sku')} placeholder="Ej. PROD-001" />
                                    {errors.sku && <p className="text-sm text-destructive">{errors.sku.message}</p>}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Categoría</Label>
                                <Controller
                                    name="category_id"
                                    control={control}
                                    render={({ field }) => (
                                        <Select
                                            value={field.value != null ? String(field.value) : 'none'}
                                            onValueChange={(v) => field.onChange(v === 'none' ? null : Number(v))}
                                        >
                                            <SelectTrigger><SelectValue placeholder="Sin categoría" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">Sin categoría</SelectItem>
                                                {categories.map((c) => (
                                                    <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="short_description">Descripción corta</Label>
                                <Input id="short_description" {...register('short_description')} placeholder="Una línea" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Descripción</Label>
                                <Textarea id="description" {...register('description')} rows={3} className="resize-none" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="barcode">Código de barras</Label>
                                    <Input id="barcode" {...register('barcode')} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Marca</Label>
                                    <Controller
                                        name="brand_id"
                                        control={control}
                                        render={({ field }) => (
                                            <Select
                                                value={field.value != null ? String(field.value) : 'none'}
                                                onValueChange={(value) => field.onChange(value === 'none' ? null : Number(value))}
                                            >
                                                <SelectTrigger><SelectValue placeholder="Seleccione marca" /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">Sin marca asignada</SelectItem>
                                                    {brands.map((brand) => (
                                                        <SelectItem key={brand.id} value={String(brand.id)}>{brand.name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="images_json">Galeria de imagenes (JSON)</Label>
                                <div className="flex flex-wrap items-center gap-3">
                                    <Input id="images_upload" type="file" accept="image/*" multiple onChange={(event) => void appendUploadedImages(event.target.files)} />
                                    {uploadingImages ? <span className="text-sm text-slate-500">Subiendo imagenes...</span> : null}
                                </div>
                                <Textarea id="images_json" rows={8} value={imagesText} onChange={(event) => setImagesText(event.target.value)} />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="price">Precio *</Label>
                                    <Input id="price" type="number" step="0.01" min={0} {...register('price')} />
                                    {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="sale_price">Precio oferta</Label>
                                    <Input id="sale_price" type="number" step="0.01" min={0} {...register('sale_price')} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="cost_price">Costo</Label>
                                    <Input id="cost_price" type="number" step="0.01" min={0} {...register('cost_price')} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="tax_rate">IVA %</Label>
                                <Input id="tax_rate" type="number" min={0} max={100} step="0.01" {...register('tax_rate')} />
                            </div>
                            <div className="space-y-2">
                                <Label>Estado</Label>
                                <Controller
                                    name="status"
                                    control={control}
                                    render={({ field }) => (
                                        <Select value={field.value ?? 'draft'} onValueChange={field.onChange}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="draft">Borrador</SelectItem>
                                                <SelectItem value="published">Publicado</SelectItem>
                                                <SelectItem value="archived">Archivado</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                            <div className="flex flex-wrap gap-6">
                                <Controller
                                    name="is_active"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="flex items-center gap-2">
                                            <Checkbox id="is_active" checked={field.value} onCheckedChange={field.onChange} />
                                            <Label htmlFor="is_active">Activo</Label>
                                        </div>
                                    )}
                                />
                                <Controller
                                    name="featured"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="flex items-center gap-2">
                                            <Checkbox id="featured" checked={field.value} onCheckedChange={field.onChange} />
                                            <Label htmlFor="featured">Destacado</Label>
                                        </div>
                                    )}
                                />
                                <Controller
                                    name="track_stock"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="flex items-center gap-2">
                                            <Checkbox id="track_stock" checked={field.value} onCheckedChange={field.onChange} />
                                            <Label htmlFor="track_stock">Controlar stock</Label>
                                        </div>
                                    )}
                                />
                                <Controller
                                    name="allow_backorders"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="flex items-center gap-2">
                                            <Checkbox id="allow_backorders" checked={field.value} onCheckedChange={field.onChange} />
                                            <Label htmlFor="allow_backorders">Permitir pedidos en espera</Label>
                                        </div>
                                    )}
                                />
                                <Controller
                                    name="requires_shipping"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="flex items-center gap-2">
                                            <Checkbox id="requires_shipping" checked={field.value} onCheckedChange={field.onChange} />
                                            <Label htmlFor="requires_shipping">Requiere envío</Label>
                                        </div>
                                    )}
                                />
                            </div>
                            {tags.length > 0 && (
                                <div className="space-y-2">
                                    <Label>Etiquetas</Label>
                                    <div className="flex flex-wrap gap-2">
                                        <Controller
                                            name="tag_ids"
                                            control={control}
                                            render={({ field }) => (
                                                <>
                                                    {tags.map((tag) => (
                                                        <div key={tag.id} className="flex items-center gap-2">
                                                            <Checkbox
                                                                id={`tag-${tag.id}`}
                                                                checked={field.value?.includes(tag.id)}
                                                                onCheckedChange={(checked) => {
                                                                    const prev = field.value ?? [];

                                                                    if (checked) {
field.onChange([...prev, tag.id]);
} else {
field.onChange(prev.filter((id) => id !== tag.id));
}
                                                                }}
                                                            />
                                                            <Label htmlFor={`tag-${tag.id}`} className="text-sm font-normal">{tag.name}</Label>
                                                        </div>
                                                    ))}
                                                </>
                                            )}
                                        />
                                    </div>
                                </div>
                            )}
                            <div className="flex gap-2 pt-2">
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? 'Guardando…' : 'Crear producto'}
                                </Button>
                                <Button type="button" variant="outline" onClick={() => router.visit('/products')}>
                                    Cancelar
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
