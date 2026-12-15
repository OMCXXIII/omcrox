import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/submit-button";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { tenantSchema } from "@/lib/validations";

async function createTenant(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "").trim();
  const segment = String(formData.get("segment") ?? "");
  const slugInput = String(formData.get("slug") ?? "").trim();
  const parsed = tenantSchema.safeParse({ name, segment, slug: slugify(slugInput || name) });
  if (!parsed.success) redirect("/dashboard/nova-empresa?error=Confira+os+campos.");

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_tenant_for_current_user", {
    p_name: parsed.data.name,
    p_segment: parsed.data.segment,
    p_slug: parsed.data.slug
  });

  if (error) redirect(`/dashboard/nova-empresa?error=${encodeURIComponent("Não foi possível criar. O endereço pode estar em uso.")}`);
  redirect("/dashboard");
}

export default async function NewTenantPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  return <div className="mx-auto max-w-2xl"><p className="eyebrow">Configuração inicial</p><h1 className="mt-2 text-3xl font-bold">Cadastre sua empresa</h1><p className="mt-3 text-slate-600">Essas informações criam sua loja digital. Você poderá completar os detalhes depois.</p>
    <form action={createTenant} className="surface mt-8 space-y-5 p-6">
      {params.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{params.error}</p>}
      <label className="block text-sm font-medium">Nome do estabelecimento<input name="name" className="field mt-2" required minLength={2} placeholder="Ex.: Piscina Cristal" /></label>
      <label className="block text-sm font-medium">Segmento<select name="segment" className="field mt-2" required defaultValue=""><option value="" disabled>Selecione</option><option value="manutencao">Manutenção e serviços</option><option value="beleza">Beleza e estética</option><option value="barbearia">Barbearia e salão</option><option value="profissional">Profissional independente</option><option value="outro">Outro</option></select></label>
      <label className="block text-sm font-medium">Endereço da loja<input name="slug" className="field mt-2" placeholder="piscina-cristal" /><span className="mt-1 block text-xs text-slate-500">Será usado no endereço público da plataforma.</span></label>
      <SubmitButton>Criar minha loja</SubmitButton>
    </form>
  </div>;
}
