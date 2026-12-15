# Regras de segurança obrigatórias

1. Nunca incluir `SUPABASE_SERVICE_ROLE_KEY` em código cliente ou variáveis `NEXT_PUBLIC_*`.
2. Não armazenar PAN completo ou CVV de cartão.
3. Toda tabela tenant-scoped deve possuir `tenant_id`, índice e política RLS.
4. Toda operação privilegiada deve validar usuário, tenant e papel no servidor.
5. Webhooks financeiros devem validar autenticidade e ser idempotentes.
6. Não confiar em preço, tenant_id ou status enviados pelo navegador.
7. Usar validação Zod em entradas de servidor.
8. Habilitar confirmação de e-mail e configurar URLs de redirect no Supabase Auth.
9. Definir política de backup e retenção antes de produção.
10. Revisar políticas RLS com testes automatizados antes de armazenar dados reais.

Este repositório é uma fundação inicial, não uma certificação de segurança nem autorização para processar pagamentos reais.
