export type PlanKey = "free" | "professional" | "business";

export type PlanDefinition = {
  key: PlanKey;
  name: string;
  priceLabel: string;
  description: string;
  enabled: boolean;
  features: string[];
  badge?: string;
};

export const PLANS: PlanDefinition[] = [
  {
    key: "free",
    name: "Gratuito",
    priceLabel: "R$ 0",
    description: "Para começar a organizar seu negócio.",
    enabled: true,
    badge: "Disponível",
    features: [
      "Uma loja digital",
      "Cadastro de serviços e produtos",
      "Cadastro e gestão básica de clientes",
      "Link público da loja na plataforma",
      "Painel administrativo básico"
    ]
  },
  {
    key: "professional",
    name: "Profissional",
    priceLabel: "Em breve",
    description: "Para negócios que precisam de mais automação.",
    enabled: false,
    features: [
      "Tudo do Gratuito",
      "Remoção da marca da plataforma",
      "Domínio próprio",
      "Cobranças recorrentes",
      "Relatórios e automações avançadas"
    ]
  },
  {
    key: "business",
    name: "Empresarial",
    priceLabel: "Em breve",
    description: "Para equipes e operações em expansão.",
    enabled: false,
    features: [
      "Tudo do Profissional",
      "Múltiplos usuários e permissões",
      "Gestão avançada de equipe",
      "Indicadores comerciais",
      "Recursos administrativos ampliados"
    ]
  }
];

export function getPlan(key: PlanKey) {
  return PLANS.find((plan) => plan.key === key) ?? PLANS[0];
}
