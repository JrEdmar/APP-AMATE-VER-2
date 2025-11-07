import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Partner } from "@shared/schema";
import { MapPin, Phone, Mail, Building2 } from "lucide-react";

interface PartnerCardProps {
  partner: Partner;
  onViewDetails?: () => void;
}

const partnerTypeLabels: Record<string, string> = {
  clinic: "Clínica Veterinária",
  petshop: "Pet Shop",
  agro: "Agropecuária",
  lab: "Laboratório",
  grooming: "Banho e Tosa",
};

export function PartnerCard({ partner, onViewDetails }: PartnerCardProps) {
  return (
    <Card className="hover-elevate transition-all" data-testid={`card-partner-${partner.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="font-semibold text-base line-clamp-1">{partner.tradeName}</h3>
            <p className="text-sm text-muted-foreground">{partner.businessName}</p>
          </div>
          {partner.logoUrl && (
            <img
              src={partner.logoUrl}
              alt={partner.tradeName}
              className="w-12 h-12 object-contain rounded grayscale hover:grayscale-0 transition-all"
              data-testid={`img-partner-logo-${partner.id}`}
            />
          )}
        </div>
        <Badge variant="secondary" className="w-fit mt-2">
          <Building2 className="w-3 h-3 mr-1" />
          {partnerTypeLabels[partner.partnerType] || partner.partnerType}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-2 text-sm">
        {partner.description && (
          <p className="text-muted-foreground line-clamp-2">{partner.description}</p>
        )}

        <div className="space-y-1 pt-2">
          {partner.city && partner.state && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{partner.city}, {partner.state}</span>
            </div>
          )}
          {partner.phone && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Phone className="w-4 h-4 flex-shrink-0" />
              <span>{partner.phone}</span>
            </div>
          )}
          {partner.email && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{partner.email}</span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-4 border-t">
        <Button
          variant="outline"
          className="w-full"
          onClick={onViewDetails}
          data-testid={`button-view-partner-${partner.id}`}
        >
          Ver Detalhes
        </Button>
      </CardFooter>
    </Card>
  );
}
