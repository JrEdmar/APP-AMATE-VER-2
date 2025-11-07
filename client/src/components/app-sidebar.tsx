import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Users,
  Building2,
  Heart,
  FileText,
  Settings,
  LogOut,
  Calendar,
  DollarSign,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export function AppSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  const adminItems = [
    { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
    { title: "Associados", url: "/admin/members", icon: Users },
    { title: "Parceiros", url: "/admin/partners", icon: Building2 },
    { title: "Benefícios", url: "/admin/benefits", icon: Heart },
    { title: "Relatórios", url: "/admin/reports", icon: FileText },
  ];

  const partnerItems = [
    { title: "Dashboard", url: "/partner", icon: LayoutDashboard },
    { title: "Agendamentos", url: "/partner/appointments", icon: Calendar },
    { title: "Tabela de Preços", url: "/partner/prices", icon: DollarSign },
    { title: "Faturamento", url: "/partner/billing", icon: FileText },
  ];

  const items = user?.role === "admin" || user?.role === "operator" ? adminItems : partnerItems;

  return (
    <Sidebar>
      <SidebarHeader className="p-6 border-b">
        <div>
          <h2 className="text-lg font-display font-semibold">Instituto AMATE</h2>
          <p className="text-sm text-muted-foreground capitalize">{user?.role || "Portal"}</p>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navegação</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className={location === item.url ? "bg-sidebar-accent" : ""}
                    data-testid={`sidebar-link-${item.title.toLowerCase()}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="w-5 h-5" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Conta</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild data-testid="sidebar-link-settings">
                  <Link href="/settings">
                    <Settings className="w-5 h-5" />
                    <span>Configurações</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => (window.location.href = "/api/logout")}
              data-testid="sidebar-button-logout"
            >
              <LogOut className="w-5 h-5" />
              <span>Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
