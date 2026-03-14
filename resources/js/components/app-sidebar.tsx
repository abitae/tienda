import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    BarChart3,
    Blocks,
    Building2,
    ChevronDown,
    ClipboardList,
    CreditCard,
    FolderTree,
    History,
    LayoutGrid,
    MapPin,
    MapPinned,
    Package,
    Palette,
    Receipt,
    Settings,
    ShoppingCart,
    Tags,
    TicketPercent,
    Truck,
    UserCircle,
    Users,
    Wallet,
    Warehouse,
    Webhook,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavUser } from '@/components/nav-user';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarRail,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

type NavModule = {
    title: string;
    icon: NonNullable<NavItem['icon']>;
    items: NavItem[];
};

const overviewItems: NavItem[] = [
    { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
];

const modules: NavModule[] = [
    {
        title: 'Administracion',
        icon: Building2,
        items: [
            { title: 'Empresas', href: '/companies', icon: Building2 },
            { title: 'Sucursales', href: '/branches', icon: MapPin },
            { title: 'Usuarios', href: '/users', icon: Users },
            { title: 'Configuracion', href: '/settings', icon: Settings },
        ],
    },
    {
        title: 'Catalogo',
        icon: Blocks,
        items: [
            { title: 'Categorias', href: '/categories', icon: FolderTree },
            { title: 'Marcas', href: '/brands', icon: Palette },
            { title: 'Tags', href: '/tags', icon: Tags },
            { title: 'Productos', href: '/products', icon: Package },
        ],
    },
    {
        title: 'Inventario',
        icon: Warehouse,
        items: [
            { title: 'Stock por sucursal', href: '/product-stocks', icon: Warehouse },
            { title: 'Movimientos', href: '/stock-movements', icon: History },
        ],
    },
    {
        title: 'Comercial',
        icon: ClipboardList,
        items: [
            { title: 'Clientes', href: '/customers', icon: UserCircle },
            { title: 'Direcciones', href: '/addresses', icon: MapPinned },
            { title: 'Carritos', href: '/carts', icon: ShoppingCart },
            { title: 'Pedidos', href: '/orders', icon: ClipboardList },
            { title: 'Facturacion', href: '/electronic-documents', icon: Receipt },
            { title: 'Guias remision', href: '/shipment-guides', icon: Truck },
            { title: 'Pagos', href: '/payments', icon: CreditCard },
            { title: 'Cupones', href: '/coupons', icon: TicketPercent },
        ],
    },
    {
        title: 'Storefront',
        icon: Palette,
        items: [
            { title: 'Banners', href: '/storefront/banners', icon: LayoutGrid },
            { title: 'Floors', href: '/storefront/floors', icon: Blocks },
            { title: 'Footer', href: '/storefront/footer', icon: Palette },
            { title: 'Beneficios', href: '/storefront/benefits', icon: Palette },
            { title: 'Configuracion visual', href: '/storefront/settings', icon: Settings },
        ],
    },
    {
        title: 'Pasarelas',
        icon: Wallet,
        items: [
            { title: 'Catalogo pasarelas', href: '/payment-gateways', icon: Wallet },
            { title: 'Config. empresa', href: '/company-payment-gateways', icon: Building2 },
            { title: 'Config. sucursal', href: '/branch-payment-gateways', icon: MapPin },
            { title: 'Intents de pago', href: '/payment-intents', icon: Receipt },
            { title: 'Webhooks', href: '/payment-webhooks', icon: Webhook },
        ],
    },
    {
        title: 'Analitica',
        icon: BarChart3,
        items: [
            { title: 'Ventas', href: '/reports/sales', icon: BarChart3 },
            { title: 'Pedidos', href: '/reports/orders', icon: BarChart3 },
            { title: 'Stock bajo', href: '/reports/stock-low', icon: AlertTriangle },
            { title: 'Top productos', href: '/reports/top-products', icon: BarChart3 },
            { title: 'Top clientes', href: '/reports/top-customers', icon: BarChart3 },
            { title: 'Ventas por sucursal', href: '/reports/sales-by-branch', icon: BarChart3 },
            { title: 'Registro de actividad', href: '/activity-logs', icon: History },
        ],
    },
];

function SidebarOverview() {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>Inicio</SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu>
                    {overviewItems.map((item) => (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={isCurrentUrl(item.href)}
                                tooltip={{ children: item.title }}
                            >
                                <Link href={item.href} prefetch>
                                    {item.icon ? <item.icon /> : null}
                                    <span>{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}

function SidebarModules() {
    const { currentUrl, isCurrentOrParentUrl, isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>Modulos</SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu>
                    {modules.map((module) => {
                        const isModuleActive = module.items.some((item) => isCurrentOrParentUrl(item.href));

                        return (
                            <Collapsible
                                key={`${module.title}-${currentUrl}`}
                                defaultOpen={isModuleActive}
                                className="group/collapsible"
                            >
                                <SidebarMenuItem>
                                    <CollapsibleTrigger asChild>
                                        <SidebarMenuButton
                                            isActive={isModuleActive}
                                            tooltip={{ children: module.title }}
                                        >
                                            <module.icon />
                                            <span>{module.title}</span>
                                            <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180 group-data-[collapsible=icon]:hidden" />
                                        </SidebarMenuButton>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent>
                                        <SidebarMenuSub>
                                            {module.items.map((item) => (
                                                <SidebarMenuSubItem key={item.title}>
                                                    <SidebarMenuSubButton
                                                        asChild
                                                        isActive={isCurrentUrl(item.href)}
                                                    >
                                                        <Link href={item.href} prefetch>
                                                            {item.icon ? <item.icon /> : null}
                                                            <span>{item.title}</span>
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuSubItem>
                                            ))}
                                        </SidebarMenuSub>
                                    </CollapsibleContent>
                                </SidebarMenuItem>
                            </Collapsible>
                        );
                    })}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild tooltip={{ children: 'Dashboard' }}>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarOverview />
                <SidebarModules />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
