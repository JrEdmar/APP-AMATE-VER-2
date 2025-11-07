import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { type Appointment } from "@shared/schema";
import { Calendar, DollarSign, Users, QrCode } from "lucide-react";
import { Link } from "wouter";

interface PartnerStats {
  todayAppointments: number;
  monthlyEarnings: string;
  totalMembers: number;
}

interface AppointmentWithPet extends Appointment {
  petName?: string;
}

export default function PartnerDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<PartnerStats>({
    queryKey: ["/api/partner/stats"],
  });

  const { data: todayAppointments = [], isLoading: appointmentsLoading } = useQuery<AppointmentWithPet[]>({
    queryKey: ["/api/partner/appointments/today"],
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-semibold mb-2">Portal do Parceiro</h1>
          <p className="text-muted-foreground">
            Gerencie seus atendimentos e agendamentos
          </p>
        </div>
        <Link href="/partner/checkin">
          <Button size="lg" data-testid="button-checkin">
            <QrCode className="w-5 h-5 mr-2" />
            Check-in QR Code
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {statsLoading ? (
          Array(3)
            .fill(0)
            .map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <Card data-testid="card-appointments-today">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Agendamentos Hoje</p>
                    <p className="text-3xl font-bold mt-2">{stats?.todayAppointments || 0}</p>
                  </div>
                  <div className="p-3 rounded-full bg-blue-100">
                    <Calendar className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-monthly-earnings">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Faturamento Mensal</p>
                    <p className="text-3xl font-bold mt-2">
                      R$ {stats?.monthlyEarnings ? parseFloat(stats.monthlyEarnings).toFixed(2) : "0,00"}
                    </p>
                  </div>
                  <div className="p-3 rounded-full bg-green-100">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-total-members">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Associados Atendidos</p>
                    <p className="text-3xl font-bold mt-2">{stats?.totalMembers || 0}</p>
                  </div>
                  <div className="p-3 rounded-full bg-primary/10">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Today's Appointments */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <h3 className="text-lg font-semibold">Agendamentos de Hoje</h3>
          <Link href="/partner/appointments">
            <Button variant="outline" size="sm" data-testid="button-view-all-appointments">
              Ver Todos
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {appointmentsLoading ? (
            <div className="space-y-3">
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
            </div>
          ) : todayAppointments.length > 0 ? (
            <div className="space-y-3">
              {todayAppointments.map((appointment: any) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between p-4 bg-muted/30 rounded-lg hover-elevate"
                  data-testid={`row-appointment-${appointment.id}`}
                >
                  <div className="flex-1">
                    <p className="font-semibold">{appointment.petName || "Pet sem nome"}</p>
                    <p className="text-sm text-muted-foreground">
                      {appointment.serviceName} • {new Date(appointment.appointmentDate).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <StatusBadge status={appointment.status} type="appointment" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8" data-testid="text-no-appointments">
              Nenhum agendamento para hoje
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
