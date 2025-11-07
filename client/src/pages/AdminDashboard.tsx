import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Building2, TrendingUp, DollarSign } from "lucide-react";

interface AdminStats {
  activeMembers: number;
  activePartners: number;
  todayAppointments: number;
  monthlyRevenue: string;
}

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
  });

  const metricCards = [
    {
      title: "Associados Ativos",
      value: stats?.activeMembers || 0,
      icon: Users,
      trend: "+12%",
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Parceiros Credenciados",
      value: stats?.activePartners || 0,
      icon: Building2,
      trend: "+8%",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Agendamentos Hoje",
      value: stats?.todayAppointments || 0,
      icon: TrendingUp,
      trend: "+24%",
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      title: "Receita Mensal",
      value: stats?.monthlyRevenue ? `R$ ${parseFloat(stats.monthlyRevenue).toFixed(2)}` : "R$ 0,00",
      icon: DollarSign,
      trend: "+15%",
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-semibold mb-2">Dashboard Administrativo</h1>
        <p className="text-muted-foreground">
          Visão geral do sistema de associados AMATE
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          Array(4)
            .fill(0)
            .map((_, i) => <Skeleton key={i} className="h-32" />)
        ) : (
          metricCards.map((metric, index) => (
            <Card key={index} data-testid={`card-metric-${index}`}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">{metric.title}</p>
                    <p className="text-3xl font-bold">{metric.value}</p>
                    <p className={`text-sm ${metric.color} font-medium`}>{metric.trend} este mês</p>
                  </div>
                  <div className={`p-3 rounded-full ${metric.bgColor}`}>
                    <metric.icon className={`w-6 h-6 ${metric.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Novos Associados</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {isLoading ? (
                Array(5)
                  .fill(0)
                  .map((_, i) => <Skeleton key={i} className="h-12" />)
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Carregando dados...
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Agendamentos Recentes</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {isLoading ? (
                Array(5)
                  .fill(0)
                  .map((_, i) => <Skeleton key={i} className="h-12" />)
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Carregando dados...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
