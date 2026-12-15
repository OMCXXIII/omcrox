# Arquitetura

## Princípios
- Monólito modular no início; separar serviços apenas quando houver necessidade comprovada.
- Multi-tenancy com `tenant_id` em todas as entidades pertencentes a uma empresa.
- PostgreSQL como fonte da verdade.
- RLS como barreira de segurança no banco.
- Regras de negócio e segredos somente no servidor.
- Integrações externas atrás de adaptadores.
- Eventos financeiros processados de forma idempotente.

## Limites desta versão
- Apenas plano `free` habilitado.
- Nenhuma cobrança real.
- Domínios personalizados apenas planejados; sem roteamento ativo.
- Checkout transacional e portal de cliente ainda não implementados.
- Loja pública lista catálogo ativo; contratação deve ser adicionada após integração segura.

## Evolução
1. Customers portal e pedidos.
2. Adaptador de pagamentos em sandbox.
3. Webhooks, fila e idempotência.
4. Domínios multi-tenant e verificação DNS.
5. Automações e recuperação.
6. SEO avançado e analytics.
