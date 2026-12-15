# Deploy e configuração

## Supabase
1. Crie um projeto Supabase.
2. Abra SQL Editor e execute `supabase/migrations/0001_initial_schema.sql`.
3. Em Authentication > URL Configuration, configure a Site URL.
4. Inclua `http://localhost:3000/auth/callback` nas Redirect URLs.
5. Copie Project URL e anon/publishable key para `.env.local`.
6. Nunca coloque service role key no navegador.

## Local
1. `npm install`
2. `cp .env.example .env.local`
3. Preencha as variáveis.
4. `npm run dev`

## GitHub
1. Crie um repositório privado.
2. Faça push do projeto.
3. Configure Actions e revise o workflow de CI.
4. Não envie `.env.local`, tokens ou chaves.

## Hospedagem
1. Importe o repositório em hospedagem compatível com Next.js.
2. Configure variáveis de ambiente.
3. Configure domínio e HTTPS.
4. Teste autenticação, RLS e rotas públicas em produção.

## Antes de convidar usuários reais
- executar revisão independente de RLS;
- testar isolamento com duas contas e duas empresas;
- configurar backups, monitoramento e política de incidentes;
- revisar LGPD, termos e privacidade;
- validar limites do plano gratuito e estratégia de migração;
- manter pagamentos reais desabilitados.
