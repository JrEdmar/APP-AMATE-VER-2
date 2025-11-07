import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PartnerCard } from "@/components/PartnerCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { type Partner } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter } from "lucide-react";

export default function PartnersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [partnerType, setPartnerType] = useState<string>("all");

  const { data: partners = [], isLoading } = useQuery<Partner[]>({
    queryKey: ["/api/partners", { type: partnerType !== "all" ? partnerType : undefined }],
  });

  const filteredPartners = partners.filter((partner) =>
    partner.tradeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    partner.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    partner.city?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-display font-semibold mb-2">Rede Credenciada</h1>
        <p className="text-muted-foreground">
          Encontre clínicas, pet shops e parceiros próximos a você
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou cidade..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-partners"
              />
            </div>
            <Select value={partnerType} onValueChange={setPartnerType}>
              <SelectTrigger className="md:w-64" data-testid="select-partner-type">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Todos os tipos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                <SelectItem value="clinic">Clínica Veterinária</SelectItem>
                <SelectItem value="petshop">Pet Shop</SelectItem>
                <SelectItem value="agro">Agropecuária</SelectItem>
                <SelectItem value="lab">Laboratório</SelectItem>
                <SelectItem value="grooming">Banho e Tosa</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Partners Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-80" />
          ))}
        </div>
      ) : filteredPartners.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPartners.map((partner: any) => (
            <PartnerCard key={partner.id} partner={partner} />
          ))}
        </div>
      ) : (
        <Card data-testid="card-no-partners">
          <CardContent className="py-12 text-center">
            <p className="text-lg font-semibold mb-2">Nenhum parceiro encontrado</p>
            <p className="text-muted-foreground">
              {searchTerm
                ? "Tente ajustar seus filtros de busca"
                : "Ainda não temos parceiros cadastrados nesta categoria"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
