import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import MemberDashboard from "@/pages/MemberDashboard";
import Onboarding from "@/pages/Onboarding";
import PartnersPage from "@/pages/PartnersPage";
import AdminDashboard from "@/pages/AdminDashboard";
import PartnerDashboard from "@/pages/PartnerDashboard";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  // Show landing for unauthenticated or loading users
  if (isLoading || !isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  // Admin/Partner with sidebar layout
  if (user?.role === "admin" || user?.role === "operator" || user?.role === "partner") {
    const style = {
      "--sidebar-width": "16rem",
      "--sidebar-width-icon": "3rem",
    };

    return (
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <header className="flex items-center gap-4 p-4 border-b bg-card sticky top-0 z-10">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
            </header>
            <main className="flex-1 overflow-auto p-8">
              <Switch>
                {user.role === "admin" || user.role === "operator" ? (
                  <>
                    <Route path="/" component={AdminDashboard} />
                    <Route path="/admin" component={AdminDashboard} />
                    <Route path="/admin/members" component={() => <div>Members (coming soon)</div>} />
                    <Route path="/admin/partners" component={() => <div>Partners (coming soon)</div>} />
                    <Route path="/admin/benefits" component={() => <div>Benefits (coming soon)</div>} />
                    <Route path="/admin/reports" component={() => <div>Reports (coming soon)</div>} />
                  </>
                ) : (
                  <>
                    <Route path="/" component={PartnerDashboard} />
                    <Route path="/partner" component={PartnerDashboard} />
                    <Route path="/partner/appointments" component={() => <div>Appointments (coming soon)</div>} />
                    <Route path="/partner/prices" component={() => <div>Prices (coming soon)</div>} />
                    <Route path="/partner/billing" component={() => <div>Billing (coming soon)</div>} />
                  </>
                )}
                <Route component={NotFound} />
              </Switch>
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  // Member routes (no sidebar)
  return (
    <Switch>
      <Route path="/" component={MemberDashboard} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/partners" component={PartnersPage} />
      <Route path="/subscribe" component={() => <div>Subscribe (coming soon)</div>} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
