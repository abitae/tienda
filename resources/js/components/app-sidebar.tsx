import { Link } from '@inertiajs/react';
import {
    LayoutGrid,
    Building2,
    MapPin,
    Users,
    Tags,
    FolderTree,
    Package,
    Warehouse,
    History,
    UserCircle,
    MapPinned,
    ShoppingCart,
    ClipboardList,
    CreditCard,
    TicketPercent,
    BarChart3,
    Settings,
    Wallet,
    Receipt,
    Webhook,
    ChevronDown,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavUser } from '@/components/nav-user';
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
    SidebarRail,
} from '@/components/ui/sidebar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { dashboard } from '@/routes';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
];

const catalogNavItems: NavItem[] = [
    { title: 'Categorías', href: '/categories', icon: FolderTree },
    { title: 'Tags', href: '/tags', icon: Tags },
    { title: 'Productos', href: '/products', icon: Package },
];

const inventoryNavItems: NavItem[] = [
    { title: 'Stock por sucursal', href: '/product-stocks', icon: Warehouse },
    { title: 'Movimientos', href: '/stock-movements', icon: History },
];

const salesNavItems: NavItem[] = [
    { title: 'Clientes', href: '/customers', icon: UserCircle },
    { title: 'Direcciones', href: '/addresses', icon: MapPinned },
    { title: 'Carritos', href: '/carts', icon: ShoppingCart },
    { title: 'Pedidos', href: '/orders', icon: ClipboardList },
    { title: 'Pagos', href: '/payments', icon: CreditCard },
    { title: 'Cupones', href: '/coupons', icon: TicketPercent },
];

const gatewaysNavItems: NavItem[] = [
    { title: 'Catálogo pasarelas', href: '/payment-gateways', icon: Wallet },
    { title: 'Config. empresa', href: '/company-payment-gateways', icon: Building2 },
    { title: 'Config. sucursal', href: '/branch-payment-gateways', icon: MapPin },
    { title: 'Intents de pago', href: '/payment-intents', icon: Receipt },
    { title: 'Webhooks', href: '/payment-webhooks', icon: Webhook },
];

const reportsNavItems: NavItem[] = [
    { title: 'Ventas', href: '/reports/sales', icon: BarChart3 },
    { title: 'Pedidos', href: '/reports/orders', icon: BarChart3 },
    { title: 'Stock bajo', href: '/reports/stock-low', icon: BarChart3 },
    { title: 'Top productos', href: '/reports/top-products', icon: BarChart3 },
    { title: 'Top clientes', href: '/reports/top-customers', icon: BarChart3 },
    { title: 'Ventas por sucursal', href: '/reports/sales-by-branch', icon: BarChart3 },
];

const adminNavItems: NavItem[] = [
    { title: 'Empresas', href: '/companies', icon: Building2 },
    { title: 'Sucursales', href: '/branches', icon: MapPin },
    { title: 'Usuarios', href: '/users', icon: Users },
];

const otherNavItems: NavItem[] = [
    { title: 'Registro de actividad', href: '/activity-logs', icon: History },
    { title: 'Configuración', href: '/settings', icon: Settings },
];

function NavGroup({
    label,
    items,
}: {
    label: string;
    items: NavItem[];
}) {
    const { isCurrentUrl } = useCurrentUrl();
    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>{label}</SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu>
                    {items.map((item) => (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={isCurrentUrl(item.href)}
                                tooltip={{ children: item.title }}
                            >
                                <Link href={item.href} prefetch>
                                    {item.icon && <item.icon />}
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

function NavGroupCollapsible({
    label,
    items,
    defaultOpen = true,
}: {
    label: string;
    items: NavItem[];
    defaultOpen?: boolean;
}) {
    const { isCurrentUrl } = useCurrentUrl();
    return (
        <Collapsible defaultOpen={defaultOpen} className="group/collapsible">
            <SidebarGroup className="px-2 py-0">
                <SidebarGroupLabel asChild>
                    <CollapsibleTrigger className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium text-sidebar-foreground/70 ring-sidebar-ring outline-hidden transition-[margin,opacity] duration-200 ease-linear hover:text-sidebar-foreground focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0 group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0">
                        {label}
                        <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                    </CollapsibleTrigger>
                </SidebarGroupLabel>
                <CollapsibleContent>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {items.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={isCurrentUrl(item.href)}
                                        tooltip={{ children: item.title }}
                                    >
                                        <Link href={item.href} prefetch>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </CollapsibleContent>
            </SidebarGroup>
        </Collapsible>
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
                <NavGroup label="Inicio" items={mainNavItems} />
                <NavGroup label="Catálogo" items={catalogNavItems} />
                <NavGroup label="Inventario" items={inventoryNavItems} />
                <NavGroup label="Ventas" items={salesNavItems} />
                <NavGroupCollapsible label="Pasarelas de pago" items={gatewaysNavItems} />
                <NavGroupCollapsible label="Reportes" items={reportsNavItems} />
                <NavGroup label="Administración" items={adminNavItems} />
                <NavGroup label="Otros" items={otherNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
