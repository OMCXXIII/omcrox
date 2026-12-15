import Link from "next/link";
import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/submit-button";
import { createClient } from "@/lib/supabase/server";

async function updateStore(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const contactEmail = String(formData.get("contact_email") ?? "").trim().toLowerCase();
  const contactPhone = String(formData.get("contact_phone") ?? "").trim();
  if (name.length < 2 || name.length > 80 || description.length > 1000 || contactPhone.length > 30) redirect("/dashboard/loja?error=Confira+os+campos.");
  const supabase = await createClient();
  const { data: membership } = await supabase.from("tenant_members").select("tenant_id,role").limit(1).maybeSingle();
  if (!membership || !["owner", "admin"].includes(membership.role)) redirect("/dashboard");
  const { error: tenantError } = await supabase.rpc("update_current_tenant_store_name", { p_tenant_id: membership.tenant_id, p_name: name });
  const { error: settingsError } = await supabase.from("tenant_settings").upsert({ tenant_id: membership.tenant_id, description: description || null, contact_email: contactEmail || null, contact_phone: contactPhone || null });
  if (tenantError || settingsError) redirect("/dashboard/loja?error=Não+foi+possível+salvar+as+alterações.");
  redirect("/dashboard/loja?success=Loja+atualizada.");
}

export default async function StoreSettingsPage({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: membership } = await supabase.from("tenant_members").select("tenant_id,role,tenants(name,slug)").limit(1).maybeSingle();
  if (!membership?.tenants) redirect("/dashboard/nova-empresa");
  const tenant = membership.tenants as any;
  const { data: settings } = await supabase.from("tenant_settings").select("description,contact_email,contact_phone").eq("tenant_id", membership.tenant_id).maybeSingle();
  const publicUrl = `${process.env.NEXT_PUBLIC_APP_URL || ""}/loja/${tenant.slug}`;
  return <div className="max-w-3xl"><p className="eyebrow">Presença digital</p><h1 className="mt-2 text-3xl font-bold">Minha loja</h1>
    <section className="surface mt-7 p-6"><p className="text-sm text-slate-500">Endereço público</p><p className="mt-2 break-all text-lg font-semibold">{publicUrl}</p><Link href={`/loja/${tenant.slug}`} target="_blank" className="button-secondary mt-4">Visualizar loja pública</Link></section>
    <form action={updateStore} className="surface mt-5 space-y-5 p-6">
      <div><h2 className="font-semibold">Informações do estabelecimento</h2><p className="mt-1 text-sm text-slate-500">Esses dados aparecem na apresentação pública da sua loja.</p></div>
      {params.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{params.error}</p>}
      {params.success && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{params.success}</p>}
      <label className="block text-sm font-medium">Nome da loja<input name="name" className="field mt-2" defaultValue={tenant.name} required minLength={2} maxLength={80} /></label>
      <label className="block text-sm font-medium">Descrição<textarea name="description" className="field mt-2 min-h-28" defaultValue={settings?.description ?? ""} maxLength={1000} placeholder="Conte brevemente o que sua empresa faz." /></label>
      <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium">E-mail de contato<input name="contact_email" type="email" className="field mt-2" defaultValue={settings?.contact_email ?? ""} /></label><label className="block text-sm font-medium">Telefone / WhatsApp<input name="contact_phone" className="field mt-2" defaultValue={settings?.contact_phone ?? ""} maxLength={30} /></label></div>
      <SubmitButton>Salvar informações</SubmitButton>
    </form>
    <section className="surface mt-5 p-6"><h2 className="font-semibold">Domínio personalizado</h2><p className="mt-2 text-sm leading-6 text-slate-500">A estrutura comercial e o roteamento para domínio próprio estão previstos, mas a validação DNS e a associação automática ainda não estão implementadas.</p><span className="mt-4 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">Planejado</span></section>
  </div>;
}
