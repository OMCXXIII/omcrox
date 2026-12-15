import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";
import { SubmitButton } from "@/components/submit-button";

async function addProduct(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(formData.get("price"));
  if (name.length < 2 || !Number.isFinite(price) || price <= 0) redirect("/dashboard/servicos?error=Confira+os+dados.");

  const supabase = await createClient();
  const { data: membership } = await supabase.from("tenant_members").select("tenant_id").limit(1).maybeSingle();
  if (!membership) redirect("/dashboard/nova-empresa");
  const { error } = await supabase.from("products").insert({
    tenant_id: membership.tenant_id,
    name,
    description,
    price_cents: Math.round(price * 100),
    item_type: "service"
  });
  if (error) redirect("/dashboard/servicos?error=Não+foi+possível+salvar.");
  redirect("/dashboard/servicos");
}

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: membership } = await supabase.from("tenant_members").select("tenant_id").limit(1).maybeSingle();
  const { data: products } = membership ? await supabase.from("products").select("id,name,description,price_cents,active").eq("tenant_id", membership.tenant_id).order("created_at", { ascending: false }) : { data: [] };
  return <div><p className="eyebrow">Catálogo</p><h1 className="mt-2 text-3xl font-bold">Produtos e serviços</h1><p className="mt-2 text-slate-500">Cadastre o que sua empresa oferece.</p>
    <div className="mt-7 grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
      <form action={addProduct} className="surface h-fit space-y-4 p-5">
        <h2 className="font-semibold">Adicionar serviço</h2>
        {params.error && <p className="text-sm text-red-600">{params.error}</p>}
        <label className="block text-sm font-medium">Nome<input name="name" className="field mt-2" required /></label>
        <label className="block text-sm font-medium">Descrição<textarea name="description" className="field mt-2 min-h-24" /></label>
        <label className="block text-sm font-medium">Preço (R$)<input name="price" type="number" min="0.01" step="0.01" className="field mt-2" required /></label>
        <SubmitButton>Salvar serviço</SubmitButton>
      </form>
      <section className="surface p-5"><h2 className="font-semibold">Itens cadastrados</h2><div className="mt-4 divide-y divide-slate-100">{(products ?? []).length === 0 ? <p className="py-8 text-center text-sm text-slate-500">Nenhum serviço cadastrado ainda.</p> : products?.map((p: any) => <div key={p.id} className="flex items-center justify-between gap-4 py-4"><div><p className="font-medium">{p.name}</p><p className="mt-1 line-clamp-1 text-xs text-slate-500">{p.description}</p></div><span className="whitespace-nowrap text-sm font-semibold">{formatCurrency(p.price_cents)}</span></div>)}</div></section>
    </div>
  </div>;
}
