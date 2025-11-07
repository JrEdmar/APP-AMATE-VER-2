import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, User, Heart, CreditCard } from "lucide-react";
import { useLocation } from "wouter";

const petSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  species: z.enum(["dog", "cat"], { required_error: "Selecione a espécie" }),
  breed: z.string().optional(),
  age: z.coerce.number().min(0).max(30).optional(),
  weight: z.coerce.number().min(0).max(200).optional(),
  gender: z.enum(["male", "female"]).optional(),
  allergies: z.string().optional(),
});

type PetForm = z.infer<typeof petSchema>;

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [pets, setPets] = useState<PetForm[]>([]);
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const form = useForm<PetForm>({
    resolver: zodResolver(petSchema),
    defaultValues: {
      name: "",
      species: undefined,
      breed: "",
      age: undefined,
      weight: undefined,
      gender: undefined,
      allergies: "",
    },
  });

  const createPetMutation = useMutation({
    mutationFn: async (petData: PetForm) => {
      return apiRequest("POST", "/api/pets", petData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pets"] });
    },
  });

  const handleAddPet = async (data: PetForm) => {
    setPets([...pets, data]);
    form.reset();
    toast({
      title: "Pet adicionado!",
      description: `${data.name} foi adicionado à sua conta.`,
    });
  };

  const handleFinish = async () => {
    try {
      // Create all pets
      for (const pet of pets) {
        await createPetMutation.mutateAsync(pet);
      }

      toast({
        title: "Cadastro concluído!",
        description: "Bem-vindo ao Clube AMATE!",
      });

      navigate("/");
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao finalizar cadastro. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const steps = [
    { number: 1, title: "Perfil", icon: User },
    { number: 2, title: "Pets", icon: Heart },
    { number: 3, title: "Pagamento", icon: CreditCard },
    { number: 4, title: "Confirmação", icon: CheckCircle },
  ];

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Progress Stepper */}
        <div className="flex items-center justify-between">
          {steps.map((s, idx) => (
            <div key={s.number} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-colors ${
                    step >= s.number
                      ? "bg-primary border-primary text-primary-foreground"
                      : "border-muted-foreground/20 text-muted-foreground"
                  }`}
                  data-testid={`step-indicator-${s.number}`}
                >
                  <s.icon className="w-5 h-5" />
                </div>
                <span className="text-xs mt-2 font-medium">{s.title}</span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 transition-colors ${
                    step > s.number ? "bg-primary" : "bg-muted-foreground/20"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-display font-semibold">
              {step === 1 && "Bem-vindo ao Clube AMATE!"}
              {step === 2 && "Cadastre seus Pets"}
              {step === 3 && "Configure o Pagamento"}
              {step === 4 && "Tudo Pronto!"}
            </h2>
            <p className="text-muted-foreground">
              {step === 1 && "Seu perfil foi criado com sucesso. Vamos continuar!"}
              {step === 2 && "Adicione até 2 pets inclusos no plano básico."}
              {step === 3 && "Configure sua forma de pagamento para ativar os benefícios."}
              {step === 4 && "Sua assinatura está ativa! Aproveite os benefícios."}
            </p>
          </CardHeader>

          <CardContent>
            {/* Step 1: Profile (Auto-completed with Replit Auth) */}
            {step === 1 && (
              <div className="space-y-4 py-8 text-center">
                <CheckCircle className="w-16 h-16 text-primary mx-auto" />
                <p className="text-lg">Seu perfil foi criado automaticamente!</p>
                <p className="text-muted-foreground">
                  Vamos agora cadastrar seus pets e configurar sua assinatura.
                </p>
              </div>
            )}

            {/* Step 2: Pets */}
            {step === 2 && (
              <div className="space-y-6">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleAddPet)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome do Pet *</FormLabel>
                          <FormControl>
                            <Input placeholder="Rex, Luna, etc." {...field} data-testid="input-pet-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="species"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Espécie *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-species">
                                <SelectValue placeholder="Selecione a espécie" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="dog">Cachorro</SelectItem>
                              <SelectItem value="cat">Gato</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="breed"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Raça</FormLabel>
                            <FormControl>
                              <Input placeholder="Labrador, Persa, etc." {...field} data-testid="input-breed" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="gender"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Sexo</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-gender">
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="male">Macho</SelectItem>
                                <SelectItem value="female">Fêmea</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="age"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Idade (anos)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="5" {...field} data-testid="input-age" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="weight"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Peso (kg)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" placeholder="15.5" {...field} data-testid="input-weight" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="allergies"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Alergias</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Descreva alergias ou condições especiais..."
                              {...field}
                              data-testid="input-allergies"
                            />
                          </FormControl>
                          <FormDescription>
                            Informações importantes para atendimentos veterinários
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button type="submit" variant="outline" className="w-full" data-testid="button-add-another-pet">
                      Adicionar Pet
                    </Button>
                  </form>
                </Form>

                {pets.length > 0 && (
                  <div className="space-y-2 pt-4 border-t">
                    <h3 className="font-semibold">Pets Adicionados ({pets.length})</h3>
                    {pets.map((pet, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 bg-muted/30 rounded-md"
                        data-testid={`row-added-pet-${idx}`}
                      >
                        <div>
                          <p className="font-medium">{pet.name}</p>
                          <p className="text-sm text-muted-foreground capitalize">
                            {pet.species === "dog" ? "Cachorro" : "Gato"}
                            {pet.breed && ` - ${pet.breed}`}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Payment */}
            {step === 3 && (
              <div className="space-y-4 py-8">
                <div className="bg-muted/30 p-6 rounded-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Plano Básico</span>
                    <span className="text-2xl font-bold text-primary">R$ 29,90/mês</span>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>✓ Até 2 pets inclusos</p>
                    <p>✓ Todos os benefícios do clube</p>
                    <p>✓ Cancelamento a qualquer momento</p>
                  </div>
                  {pets.length > 2 && (
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-sm">{pets.length - 2} pet(s) adicional(is)</span>
                      <span className="font-medium">
                        + R$ {((pets.length - 2) * 8.9).toFixed(2)}/mês
                      </span>
                    </div>
                  )}
                </div>

                <Button
                  className="w-full"
                  onClick={() => (window.location.href = "/subscribe")}
                  data-testid="button-setup-payment"
                >
                  Configurar Pagamento
                </Button>
              </div>
            )}

            {/* Step 4: Confirmation */}
            {step === 4 && (
              <div className="space-y-4 py-8 text-center">
                <CheckCircle className="w-20 h-20 text-primary mx-auto" />
                <h3 className="text-2xl font-semibold">Bem-vindo ao Clube AMATE!</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Sua assinatura está ativa. Você já pode aproveitar todos os benefícios para cuidar dos seus pets.
                </p>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex justify-between border-t pt-6">
            {step > 1 && step < 4 && (
              <Button variant="outline" onClick={() => setStep(step - 1)} data-testid="button-back">
                Voltar
              </Button>
            )}
            {step < 3 && (
              <Button
                onClick={() => setStep(step + 1)}
                className="ml-auto"
                disabled={step === 2 && pets.length === 0}
                data-testid="button-next"
              >
                Continuar
              </Button>
            )}
            {step === 4 && (
              <Button onClick={handleFinish} className="ml-auto" data-testid="button-finish">
                Ir para Dashboard
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
