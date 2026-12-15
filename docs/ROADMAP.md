# Roadmap

## Fase 1 — Fundação (atual)
- [x] Next.js + TypeScript
- [x] Supabase SSR
- [x] Autenticação básica
- [x] Multi-tenant inicial
- [x] RLS inicial
- [x] Cadastro de empresa
- [x] Catálogo básico
- [x] Loja pública por slug
- [x] Três planos apresentados; somente Gratuito habilitado

## Fase 2 — Operação
- [ ] Edição de perfil da loja
- [ ] Gestão de clientes
- [ ] Upload de logotipo
- [ ] Pedidos e checkout
- [ ] Área do cliente
- [ ] Testes automatizados de isolamento tenant

## Fase 3 — Financeiro
- [ ] Sandbox do provedor
- [ ] Adaptador de pagamentos
- [ ] Assinaturas
- [ ] Pix, boleto e cartão
- [ ] Webhooks idempotentes
- [ ] Reconciliação

## Fase 4 — Crescimento
- [ ] Domínios personalizados
- [ ] SEO por loja
- [ ] E-mail transacional
- [ ] Recuperação de pagamentos
- [ ] Carrinho abandonado
- [ ] Analytics

## Fase 5 — Planos pagos
- [ ] Feature flags no servidor
- [ ] Entitlements por plano
- [ ] Assinatura da plataforma
- [ ] White-label
- [ ] Recursos Empresarial


## Entregue nesta etapa
- [x] Edição de informações públicas da loja.
- [x] Cadastro manual de clientes.
- [x] Recebimento de solicitações de interesse no catálogo público.
- [x] Visualização das solicitações no painel da empresa.
- [x] Migration dedicada com RLS para solicitações públicas.

## Próxima etapa necessária
- Checkout com provedor de pagamentos em ambiente sandbox.
- Cadastro de meios de pagamento tokenizados pelo provedor (nunca armazenar cartão no SaaS).
- Assinaturas, cobranças recorrentes, Pix/boleto e webhooks idempotentes.
- Conversão de solicitação em cliente e acompanhamento do funil.
- Testes automatizados e revisão de segurança/LGPD.
