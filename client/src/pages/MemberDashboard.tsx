import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { MembershipCard } from "@/components/MembershipCard";
import { BenefitCard } from "@/components/BenefitCard";
import { PetCard } from "@/components/PetCard";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { type Membership, type Pet, type Benefit, type UsageLedger } from "@shared/schema";
import {
  Calendar,
  Package,
  Phone,
  User,
  LogOut,
  Plus,
} from "lucide-react";
import { Link } from "wouter";

export default function MemberDashboard() {
  const { user } = useAuth();

  const { data: membership, isLoading: membershipLoading } = useQuery<Membership>({
    queryKey: ["/api/membership"],
  });

  const { data: pets = [], isLoading: petsLoading } = useQuery<Pet[]>({
    queryKey: ["/api/pets"],
  });

  const { data: benefits = [], isLoading: benefitsLoading } = useQuery<Benefit[]>({
    queryKey: ["/api/benefits"],
  });

  const { data: recentActivity = [], isLoading: activityLoading } = useQuery<UsageLedger[]>({
    queryKey: ["/api/ledger"],
  });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="font-display font-semibold text-lg">Olá, {user.firstName}!</h1>
                <p className="text-sm text-muted-foreground">Bem-vindo de volta</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => (window.location.href = "/api/logout")}
              data-testid="button-logout"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8">
        {/* Membership Card */}
        {membershipLoading ? (
          <Skeleton className="h-48 rounded-xl" />
        ) : membership ? (
          <MembershipCard user={user} membership={membership} petCount={pets.length} />
        ) : (
          <Card className="bg-yellow-50 border-yellow-200" data-testid="card-no-membership">
            <CardContent className="py-8 text-center">
              <p className="text-lg font-semibold mb-2">Você ainda não possui uma assinatura ativa</p>
              <p className="text-muted-foreground mb-4">
                Assine agora e aproveite todos os benefícios do Clube AMATE
              </p>
              <Link href="/subscribe">
                <Button data-testid="button-subscribe-now">Assinar Agora</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link href="/appointments/new">
            <Button variant="outline" className="w-full h-24 flex flex-col gap-2 hover-elevate" data-testid="button-quick-appointment">
              <Calendar className="w-6 h-6" />
              <span className="text-sm font-medium">Agendar</span>
            </Button>
          </Link>
          <Link href="/orders/new">
            <Button variant="outline" className="w-full h-24 flex flex-col gap-2 hover-elevate" data-testid="button-quick-order">
              <Package className="w-6 h-6" />
              <span className="text-sm font-medium">Pedir Ração</span>
            </Button>
          </Link>
          <Link href="/telehealth">
            <Button variant="outline" className="w-full h-24 flex flex-col gap-2 hover-elevate" data-testid="button-quick-telehealth">
              <Phone className="w-6 h-6" />
              <span className="text-sm font-medium">Teleorientação</span>
            </Button>
          </Link>
          <Link href="/profile">
            <Button variant="outline" className="w-full h-24 flex flex-col gap-2 hover-elevate" data-testid="button-quick-profile">
              <User className="w-6 h-6" />
              <span className="text-sm font-medium">Perfil</span>
            </Button>
          </Link>
        </div>

        {/* Pets Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-semibold">Meus Pets</h2>
            <Link href="/pets/new">
              <Button variant="outline" size="sm" data-testid="button-add-pet">
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Pet
              </Button>
            </Link>
          </div>

          {petsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : pets.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pets.map((pet: any) => (
                <PetCard key={pet.id} pet={pet} />
              ))}
            </div>
          ) : (
            <Card data-testid="card-no-pets">
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground mb-4">Você ainda não cadastrou nenhum pet</p>
                <Link href="/pets/new">
                  <Button data-testid="button-add-first-pet">
                    <Plus className="w-4 h-4 mr-2" />
                    Cadastrar Primeiro Pet
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Benefits Grid */}
        <div className="space-y-4">
          <h2 className="text-2xl font-display font-semibold">Benefícios Disponíveis</h2>

          {benefitsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-80" />
              ))}
            </div>
          ) : benefits.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {benefits.map((benefit: any) => (
                <BenefitCard
                  key={benefit.id}
                  benefit={benefit}
                  usage={benefit.usage || { current: 0, limit: benefit.rule?.monthlyLimit || 0 }}
                />
              ))}
            </div>
          ) : (
            <Card data-testid="card-no-benefits">
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">Nenhum benefício disponível no momento</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Recent Activity */}
        {!activityLoading && recentActivity.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-display font-semibold">Atividade Recente</h2>
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold">Últimas Transações</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentActivity.slice(0, 5).map((activity: any) => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between py-2 border-b last:border-0"
                      data-testid={`row-activity-${activity.id}`}
                    >
                      <div>
                        <p className="font-medium">{activity.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(activity.date).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      {activity.value && (
                        <p className="font-semibold">R$ {parseFloat(activity.value).toFixed(2)}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
