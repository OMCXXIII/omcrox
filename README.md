# Negócio — plataforma SaaS multiempresa

Base inicial para uma plataforma de lojas digitais, catálogo de serviços, gestão de clientes e futura cobrança recorrente.

## Estado atual
Esta é uma fundação de desenvolvimento. O plano Gratuito é o único habilitado. Os planos Profissional e Empresarial aparecem como "Em breve". Pagamentos reais e domínios personalizados não estão ativos. O fluxo de interesse público é apenas uma solicitação de contato; não cria assinatura nem movimenta dinheiro.

## Requisitos
- Node.js 20.9+
- npm
- Projeto Supabase

## Instalação local

```bash
npm install
cp .env.example .env.local
```

Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` com os dados do projeto Supabase.

Execute, nesta ordem, as migrations `supabase/migrations/0001_initial_schema.sql` e `supabase/migrations/0002_store_inquiries.sql` no SQL Editor do Supabase ou utilize Supabase CLI.

Depois:

```bash
npm run dev
```

Abra http://localhost:3000.

## Supabase Auth
No painel Supabase:
1. Ative Email provider.
2. Configure confirmação de e-mail conforme sua política.
3. Adicione `http://localhost:3000/auth/callback` às Redirect URLs.
4. Para produção, adicione a URL HTTPS do domínio oficial.

## GitHub
Crie um repositório privado e envie os arquivos:

```bash
git init
git add .
git commit -m "chore: initial SaaS foundation"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

## Deploy
Conecte o repositório à Vercel ou hospedagem compatível com Next.js. Configure as mesmas variáveis de ambiente no painel de hospedagem. Não use GitHub Pages para hospedar o backend ou rotas dinâmicas desta aplicação.

## Verificações

```bash
npm run typecheck
npm run lint
npm run build
```

## Funcionalidades desta etapa
- Edição do nome, descrição e contatos públicos da loja.
- Cadastro manual de clientes com e-mail, telefone e observações.
- Formulário público de interesse por serviço/produto, com registro no painel de clientes.
- O pedido público é um lead de contato, não um checkout financeiro.
- A migration `0002_store_inquiries.sql` adiciona tabela, índices e políticas RLS para solicitações.

## Estrutura
- `src/app`: rotas e páginas
- `src/components`: componentes compartilhados
- `src/lib`: utilitários, validações e clientes Supabase
- `supabase/migrations`: schema e políticas
- `docs`: arquitetura, segurança e roadmap

## Importante
Antes de produção:
- revisar e testar todas as políticas RLS;
- adicionar testes automatizados;
- configurar monitoramento, backups e alertas;
- implementar fluxo de exclusão/exportação LGPD;
- revisar termos, privacidade e responsabilidades;
- não habilitar pagamentos até implementar webhooks, idempotência, reconciliação e onboarding financeiro.
