-- Initial schema for the multi-tenant SaaS.
-- Apply through Supabase SQL Editor or Supabase CLI migrations.

create extension if not exists pgcrypto;

create type public.tenant_role as enum ('owner', 'admin', 'staff');
create type public.item_type as enum ('product', 'service');
create type public.tenant_status as enum ('active', 'suspended', 'pending');

create table public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  segment text not null,
  plan text not null default 'free' check (plan in ('free', 'professional', 'business')),
  status public.tenant_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tenant_members (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.tenant_role not null default 'owner',
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

create table public.tenant_settings (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  logo_url text,
  primary_color text not null default '#2446A6',
  description text,
  contact_email text,
  contact_phone text,
  public_email text,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  description text,
  item_type public.item_type not null default 'service',
  price_cents bigint not null check (price_cents >= 0),
  currency text not null default 'BRL',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tenant_domains (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  hostname text not null unique,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'failed')),
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.platform_plans (
  key text primary key check (key in ('free', 'professional', 'business')),
  name text not null,
  enabled boolean not null default false,
  display_price text not null,
  features jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.platform_plans (key, name, enabled, display_price, features) values
('free', 'Gratuito', true, 'R$ 0', '["Uma loja digital","Cadastro de serviços e produtos","Gestão básica de clientes","Link público da loja"]'::jsonb),
('professional', 'Profissional', false, 'Em breve', '["Remoção da marca","Domínio próprio","Cobranças recorrentes","Relatórios avançados"]'::jsonb),
('business', 'Empresarial', false, 'Em breve', '["Múltiplos usuários","Gestão de equipes","Indicadores comerciais","Recursos ampliados"]'::jsonb)
on conflict (key) do nothing;

create index tenant_members_user_id_idx on public.tenant_members(user_id);
create index products_tenant_active_idx on public.products(tenant_id, active);
create index customers_tenant_created_idx on public.customers(tenant_id, created_at desc);
create index tenant_domains_hostname_idx on public.tenant_domains(hostname);

-- Membership helper: security definer avoids recursive RLS on tenant_members.
create or replace function public.is_tenant_member(target_tenant uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.tenant_members tm
    where tm.tenant_id = target_tenant
      and tm.user_id = (select auth.uid())
  );
$$;

create or replace function public.has_tenant_role(target_tenant uuid, allowed_roles public.tenant_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.tenant_members tm
    where tm.tenant_id = target_tenant
      and tm.user_id = (select auth.uid())
      and tm.role = any(allowed_roles)
  );
$$;

-- Safe bootstrap: creates a tenant and owner membership atomically for the logged-in user.
create or replace function public.create_tenant_for_current_user(
  p_name text,
  p_segment text,
  p_slug text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_tenant_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if char_length(trim(p_name)) < 2 or char_length(trim(p_name)) > 80 then
    raise exception 'Invalid tenant name';
  end if;

  if p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(p_slug) < 3 or char_length(p_slug) > 50 then
    raise exception 'Invalid tenant slug';
  end if;

  insert into public.tenants (name, segment, slug, plan)
  values (trim(p_name), trim(p_segment), p_slug, 'free')
  returning id into new_tenant_id;

  insert into public.tenant_members (tenant_id, user_id, role)
  values (new_tenant_id, auth.uid(), 'owner');

  insert into public.tenant_settings (tenant_id)
  values (new_tenant_id);

  return new_tenant_id;
end;
$$;

revoke all on function public.create_tenant_for_current_user(text, text, text) from public;
grant execute on function public.create_tenant_for_current_user(text, text, text) to authenticated;

alter table public.tenants enable row level security;
alter table public.tenant_members enable row level security;
alter table public.tenant_settings enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.tenant_domains enable row level security;
alter table public.platform_plans enable row level security;

create policy "Members can read their tenants"
on public.tenants for select to authenticated
using (public.is_tenant_member(id));

-- Public storefronts may read only active tenant records.
-- Do not add private contact, billing or identity data to this table.
create policy "Public can read active tenant storefront identity"
on public.tenants for select to anon, authenticated
using (status = 'active');

-- Tenant plan changes are intentionally not exposed to tenant users.
-- Plan entitlements will be controlled by trusted server-side billing logic later.

create policy "Members can read memberships in their tenants"
on public.tenant_members for select to authenticated
using (public.is_tenant_member(tenant_id));

create policy "Owners can manage memberships"
on public.tenant_members for all to authenticated
using (public.has_tenant_role(tenant_id, array['owner']::public.tenant_role[]))
with check (public.has_tenant_role(tenant_id, array['owner']::public.tenant_role[]));

create policy "Members can read tenant settings"
on public.tenant_settings for select to authenticated
using (public.is_tenant_member(tenant_id));

create policy "Owners and admins manage tenant settings"
on public.tenant_settings for all to authenticated
using (public.has_tenant_role(tenant_id, array['owner','admin']::public.tenant_role[]))
with check (public.has_tenant_role(tenant_id, array['owner','admin']::public.tenant_role[]));

create policy "Public can read active products from active tenants"
on public.products for select to anon, authenticated
using (
  active = true and exists (
    select 1 from public.tenants t
    where t.id = tenant_id and t.status = 'active'
  )
);

create policy "Members can manage products"
on public.products for all to authenticated
using (public.has_tenant_role(tenant_id, array['owner','admin','staff']::public.tenant_role[]))
with check (public.has_tenant_role(tenant_id, array['owner','admin','staff']::public.tenant_role[]));

create policy "Members can read customers"
on public.customers for select to authenticated
using (public.is_tenant_member(tenant_id));

create policy "Owners and admins manage customers"
on public.customers for all to authenticated
using (public.has_tenant_role(tenant_id, array['owner','admin']::public.tenant_role[]))
with check (public.has_tenant_role(tenant_id, array['owner','admin']::public.tenant_role[]));

create policy "Public can read verified tenant domains"
on public.tenant_domains for select to anon, authenticated
using (verification_status = 'verified');

create policy "Owners manage tenant domains"
on public.tenant_domains for all to authenticated
using (public.has_tenant_role(tenant_id, array['owner']::public.tenant_role[]))
with check (public.has_tenant_role(tenant_id, array['owner']::public.tenant_role[]));

create policy "Anyone can read public platform plans"
on public.platform_plans for select to anon, authenticated
using (true);

-- Do not expose platform plan mutation to normal tenant users.
