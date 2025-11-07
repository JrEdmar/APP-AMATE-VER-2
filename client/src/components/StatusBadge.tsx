import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, XCircle, AlertTriangle } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  type?: "membership" | "appointment" | "order" | "eligibility";
}

export function StatusBadge({ status, type = "membership" }: StatusBadgeProps) {
  type ConfigType = {
    label: string;
    icon: typeof CheckCircle;
    className: string;
  };

  type Configs = {
    [key: string]: {
      [key: string]: ConfigType;
    };
  };

  const configs: Configs = {
    membership: {
      active: { label: "Ativo", icon: CheckCircle, className: "bg-green-100 text-green-800 border-green-200" },
      pending: { label: "Pendente", icon: Clock, className: "bg-yellow-100 text-yellow-800 border-yellow-200" },
      suspended: { label: "Suspenso", icon: XCircle, className: "bg-red-100 text-red-800 border-red-200" },
      grace_period: { label: "Período de Carência", icon: AlertTriangle, className: "bg-orange-100 text-orange-800 border-orange-200" },
      cancelled: { label: "Cancelado", icon: XCircle, className: "bg-gray-100 text-gray-800 border-gray-200" },
    },
    appointment: {
      pending: { label: "Pendente", icon: Clock, className: "bg-yellow-100 text-yellow-800 border-yellow-200" },
      confirmed: { label: "Confirmado", icon: CheckCircle, className: "bg-blue-100 text-blue-800 border-blue-200" },
      completed: { label: "Concluído", icon: CheckCircle, className: "bg-green-100 text-green-800 border-green-200" },
      cancelled: { label: "Cancelado", icon: XCircle, className: "bg-gray-100 text-gray-800 border-gray-200" },
      no_show: { label: "Não Compareceu", icon: XCircle, className: "bg-red-100 text-red-800 border-red-200" },
    },
    order: {
      pending: { label: "Pendente", icon: Clock, className: "bg-yellow-100 text-yellow-800 border-yellow-200" },
      confirmed: { label: "Confirmado", icon: CheckCircle, className: "bg-blue-100 text-blue-800 border-blue-200" },
      in_transit: { label: "Em Trânsito", icon: Clock, className: "bg-purple-100 text-purple-800 border-purple-200" },
      delivered: { label: "Entregue", icon: CheckCircle, className: "bg-green-100 text-green-800 border-green-200" },
      cancelled: { label: "Cancelado", icon: XCircle, className: "bg-gray-100 text-gray-800 border-gray-200" },
    },
    eligibility: {
      eligible: { label: "Elegível", icon: CheckCircle, className: "bg-green-100 text-green-800 border-green-200" },
      near_limit: { label: "Próximo ao Limite", icon: AlertTriangle, className: "bg-orange-100 text-orange-800 border-orange-200" },
      not_eligible: { label: "Não Elegível", icon: XCircle, className: "bg-red-100 text-red-800 border-red-200" },
    },
  };

  const config = configs[type]?.[status] || { label: status, icon: Clock, className: "bg-gray-100 text-gray-800 border-gray-200" };
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={`inline-flex items-center gap-1 ${config.className}`} data-testid={`badge-${status}`}>
      <Icon className="w-3 h-3" />
      <span className="text-xs font-medium">{config.label}</span>
    </Badge>
  );
}
