-- Public storefront inquiries. This is a lead/contact request, NOT a payment.
create table if not exists public.store_inquiries (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  customer_name text not null check (char_length(customer_name) between 2 and 120),
  email text,
  phone text,
  message text check (message is null or char_length(message) <= 1000),
  created_at timestamptz not null default now(),
  constraint store_inquiries_contact_required check (coalesce(nullif(trim(email), ''), nullif(trim(phone), '')) is not null)
);

create index if not exists store_inquiries_tenant_created_idx
  on public.store_inquiries(tenant_id, created_at desc);

alter table public.store_inquiries enable row level security;

create policy "Public can submit inquiries to active stores"
on public.store_inquiries for insert to anon, authenticated
with check (
  exists (
    select 1 from public.tenants t
    where t.id = tenant_id and t.status = 'active'
  )
  and (
    product_id is null or exists (
      select 1 from public.products p
      where p.id = product_id and p.tenant_id = tenant_id and p.active = true
    )
  )
);

create policy "Tenant members can read their store inquiries"
on public.store_inquiries for select to authenticated
using (public.is_tenant_member(tenant_id));

-- No public update/delete policy: inquiries can only be reviewed by the store team.

-- Storefront settings entered by the merchant are intentionally public-facing.
create policy "Public can read settings of active stores"
on public.tenant_settings for select to anon, authenticated
using (exists (select 1 from public.tenants t where t.id = tenant_id and t.status = 'active'));

-- Update only the storefront name through a trusted function so regular users
-- cannot change the tenant plan or status through a broad table UPDATE grant.
create or replace function public.update_current_tenant_store_name(p_tenant_id uuid, p_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.has_tenant_role(p_tenant_id, array['owner','admin']::public.tenant_role[]) then
    raise exception 'Not authorized';
  end if;
  if char_length(trim(p_name)) < 2 or char_length(trim(p_name)) > 80 then
    raise exception 'Invalid store name';
  end if;
  update public.tenants set name = trim(p_name), updated_at = now() where id = p_tenant_id;
end;
$$;
revoke all on function public.update_current_tenant_store_name(uuid, text) from public;
grant execute on function public.update_current_tenant_store_name(uuid, text) to authenticated;
