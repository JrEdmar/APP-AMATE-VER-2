import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { User, Membership } from "@shared/schema";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { Calendar, Users } from "lucide-react";

interface MembershipCardProps {
  user: User;
  membership: Membership;
  petCount: number;
}

export function MembershipCard({ user, membership, petCount }: MembershipCardProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState("");

  useEffect(() => {
    QRCode.toDataURL(membership.id, {
      width: 200,
      margin: 1,
      color: {
        dark: "#142E1C", // primary color
        light: "#FFFFFF",
      },
    }).then(setQrCodeUrl);
  }, [membership.id]);

  return (
    <Card className="overflow-hidden bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg" data-testid="card-membership">
      <div className="p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-display font-semibold">Instituto AMATE</h2>
            <p className="text-sm opacity-90">Cartão de Associado</p>
          </div>
          <StatusBadge status={membership.status} type="membership" />
        </div>

        <div className="space-y-2">
          <div>
            <p className="text-xs opacity-80">Associado</p>
            <p className="text-lg font-semibold">{user.firstName} {user.lastName}</p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{petCount} {petCount === 1 ? "Pet" : "Pets"}</span>
            </div>
            {membership.renewalDate && (
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>Renovação: {new Date(membership.renewalDate).toLocaleDateString('pt-BR')}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-end justify-between pt-4 border-t border-primary-foreground/20">
          <div className="space-y-1">
            <p className="text-xs opacity-80">ID do Associado</p>
            <p className="font-mono text-sm font-medium">{membership.id.slice(0, 8).toUpperCase()}</p>
          </div>
          {qrCodeUrl && (
            <div className="bg-white p-2 rounded-md">
              <img src={qrCodeUrl} alt="QR Code" className="w-20 h-20" data-testid="img-qrcode" />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
