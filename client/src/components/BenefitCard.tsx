import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Benefit, BenefitRule } from "@shared/schema";
import {
  Stethoscope,
  TestTube,
  Truck,
  Scissors,
  Phone,
  Pill,
  Heart,
  Package,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";

interface BenefitCardProps {
  benefit: Benefit & { rule?: BenefitRule };
  usage: { current: number; limit: number };
  onAction?: () => void;
}

const iconMap: Record<string, any> = {
  consultation: Stethoscope,
  exam: TestTube,
  delivery: Truck,
  grooming: Scissors,
  telehealth: Phone,
  vaccine: Pill,
  dental: Heart,
  product: Package,
};

export function BenefitCard({ benefit, usage, onAction }: BenefitCardProps) {
  const Icon = iconMap[benefit.category] || Package;
  const progressPercent = usage.limit > 0 ? (usage.current / usage.limit) * 100 : 0;
  const isNearLimit = progressPercent >= 80;
  const isAtLimit = usage.current >= usage.limit;

  const eligibilityStatus = isAtLimit ? "not_eligible" : isNearLimit ? "near_limit" : "eligible";

  return (
    <Card className="flex flex-col hover-elevate transition-all" data-testid={`card-benefit-${benefit.slug}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10">
            <Icon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-base">{benefit.name}</h3>
            <p className="text-xs text-muted-foreground">{benefit.category}</p>
          </div>
        </div>
        <StatusBadge status={eligibilityStatus} type="eligibility" />
      </CardHeader>

      <CardContent className="space-y-4 flex-1">
        <p className="text-sm text-foreground/80">{benefit.description}</p>

        {usage.limit > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Uso</span>
              <span className="font-medium" data-testid={`text-usage-${benefit.slug}`}>
                {usage.current}/{usage.limit}
              </span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>
        )}

        {benefit.rule && (
          <div className="grid grid-cols-2 gap-2 pt-2 border-t text-xs">
            {benefit.rule.discountPercentage && (
              <div>
                <p className="text-muted-foreground">Desconto</p>
                <p className="font-semibold text-primary">{benefit.rule.discountPercentage}%</p>
              </div>
            )}
            {benefit.rule.coparticipation && (
              <div>
                <p className="text-muted-foreground">Coparticipação</p>
                <p className="font-semibold">R$ {parseFloat(benefit.rule.coparticipation).toFixed(2)}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-4 border-t">
        <Button
          className="w-full"
          variant={isAtLimit ? "outline" : "default"}
          disabled={isAtLimit}
          onClick={onAction}
          data-testid={`button-use-${benefit.slug}`}
        >
          {isAtLimit ? "Limite Atingido" : "Usar Benefício"}
        </Button>
      </CardFooter>
    </Card>
  );
}
