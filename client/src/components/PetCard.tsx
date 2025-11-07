import { Card, CardContent } from "@/components/ui/card";
import { Pet } from "@shared/schema";
import { Dog, Cat, Calendar, Weight } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface PetCardProps {
  pet: Pet;
  onClick?: () => void;
}

export function PetCard({ pet, onClick }: PetCardProps) {
  const SpeciesIcon = pet.species === "dog" ? Dog : Cat;

  return (
    <Card
      className="hover-elevate active-elevate-2 cursor-pointer transition-all"
      onClick={onClick}
      data-testid={`card-pet-${pet.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <Avatar className="w-16 h-16">
            {pet.imageUrl ? (
              <AvatarImage src={pet.imageUrl} alt={pet.name} className="object-cover" />
            ) : (
              <AvatarFallback className="bg-primary/10">
                <SpeciesIcon className="w-8 h-8 text-primary" />
              </AvatarFallback>
            )}
          </Avatar>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base truncate" data-testid={`text-pet-name-${pet.id}`}>{pet.name}</h3>
            <p className="text-sm text-muted-foreground capitalize">{pet.breed || pet.species}</p>

            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              {pet.age && (
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>{pet.age} {pet.age === 1 ? "ano" : "anos"}</span>
                </div>
              )}
              {pet.weight && (
                <div className="flex items-center gap-1">
                  <Weight className="w-3 h-3" />
                  <span>{pet.weight}kg</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
