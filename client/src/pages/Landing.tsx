import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import {
  Stethoscope,
  Truck,
  Heart,
  Phone,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import heroImage from "@assets/generated_images/Happy_owner_with_dog_at_vet_6375f4f5.png";

export default function Landing() {
  const features = [
    {
      icon: Stethoscope,
      title: "Consultas com Desconto",
      description: "Até 30% de desconto em consultas veterinárias na rede credenciada",
    },
    {
      icon: Truck,
      title: "Entrega Grátis de Ração",
      description: "Até 2 entregas gratuitas por mês em pedidos acima de R$ 79",
    },
    {
      icon: Heart,
      title: "Exames e Vacinas",
      description: "Preços especiais em exames básicos e campanhas de vacinação",
    },
    {
      icon: Phone,
      title: "Teleorientação Veterinária",
      description: "Atendimento online para tirar dúvidas sem sair de casa",
    },
  ];

  const benefits = [
    "Cobertura para até 2 pets inclusos",
    "Sem carência para teleorientação",
    "Acesso à rede de parceiros credenciados",
    "Cancelamento a qualquer momento",
    "Pets adicionais por apenas R$ 8,90/mês",
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative h-96 md:h-[500px] overflow-hidden">
        <img
          src={heroImage}
          alt="Tutor feliz com seu pet"
          className="w-full h-full object-cover"
          data-testid="img-hero"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="max-w-4xl mx-auto px-4 text-center text-white space-y-6">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold leading-tight">
              Cuidado completo para seu pet por{" "}
              <span className="text-green-400">R$ 29,90/mês</span>
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
              Acesso a uma rede de veterinários, pet shops e serviços com valores especiais.
              Transparência, confiança e economia para você e seu pet.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button
                size="lg"
                className="text-lg px-8 py-6 bg-white/10 backdrop-blur-md hover:bg-white/20 border border-white/20"
                onClick={() => (window.location.href = "/api/login")}
                data-testid="button-login"
              >
                Entrar
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 py-6 bg-white text-primary hover:bg-white/90"
                onClick={() => document.getElementById("benefits")?.scrollIntoView({ behavior: "smooth" })}
                data-testid="button-learn-more"
              >
                Saiba Mais
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 md:py-24 px-4 bg-background" id="benefits">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-semibold mb-4">
              Benefícios do Clube AMATE
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Tudo que seu pet precisa em um único lugar, com preços justos e transparentes
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {features.map((feature, index) => (
              <Card key={index} className="hover-elevate transition-all" data-testid={`card-feature-${index}`}>
                <CardHeader>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pricing */}
          <Card className="max-w-2xl mx-auto bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardHeader className="text-center pb-6">
              <h3 className="text-2xl font-display font-semibold mb-2">Plano Único</h3>
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-5xl font-bold text-primary">R$ 29,90</span>
                <span className="text-lg text-muted-foreground">/mês</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-3">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3" data-testid={`list-benefit-${index}`}>
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <Button
                size="lg"
                className="w-full text-lg py-6"
                onClick={() => (window.location.href = "/api/login")}
                data-testid="button-subscribe"
              >
                Começar Agora
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Carência de 15 dias para serviços eletivos. Teleorientação sem carência.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t py-8 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          <p>© 2025 Instituto AMATE. Todos os direitos reservados.</p>
          <p className="mt-2">
            Clube de benefícios para tutores responsáveis. Transparência e cuidado com seu pet.
          </p>
        </div>
      </footer>
    </div>
  );
}
