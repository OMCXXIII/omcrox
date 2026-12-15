import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/submit-button";
import { createClient } from "@/lib/supabase/server";

async function addCustomer(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  if (name.length < 2 || name.length > 120 || (!email && !phone)) redirect("/dashboard/clientes?error=Informe+o+nome+e+ao+menos+um+contato.");
  const supabase = await createClient();
  const { data: membership } = await supabase.from("tenant_members").select("tenant_id").limit(1).maybeSingle();
  if (!membership) redirect("/dashboard/nova-empresa");
  const { error } = await supabase.from("customers").insert({ tenant_id: membership.tenant_id, name, email: email || null, phone: phone || null, notes: notes || null });
  if (error) redirect("/dashboard/clientes?error=Não+foi+possível+cadastrar+o+cliente.");
  redirect("/dashboard/clientes?success=Cliente+cadastrado.");
}

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: membership } = await supabase.from("tenant_members").select("tenant_id").limit(1).maybeSingle();
  if (!membership) redirect("/dashboard/nova-empresa");
  const [{ data: customers }, { data: inquiries }] = await Promise.all([
    supabase.from("customers").select("id,name,email,phone,notes,created_at").eq("tenant_id", membership.tenant_id).order("created_at", { ascending: false }),
    supabase.from("store_inquiries").select("id,customer_name,email,phone,message,created_at,products(name)").eq("tenant_id", membership.tenant_id).order("created_at", { ascending: false })
  ]);
  return <div>
    <p className="eyebrow">Relacionamento</p><h1 className="mt-2 text-3xl font-bold">Clientes</h1><p className="mt-2 text-slate-500">Organize sua carteira e acompanhe os pedidos recebidos pela loja.</p>
    <div className="mt-7 grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
      <form action={addCustomer} className="surface h-fit space-y-4 p-5">
        <h2 className="font-semibold">Adicionar cliente</h2>
        {params.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{params.error}</p>}
        {params.success && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{params.success}</p>}
        <label className="block text-sm font-medium">Nome completo<input name="name" className="field mt-2" required minLength={2} maxLength={120} /></label>
        <label className="block text-sm font-medium">E-mail<input name="email" type="email" className="field mt-2" /></label>
        <label className="block text-sm font-medium">Telefone / WhatsApp<input name="phone" className="field mt-2" placeholder="(21) 99999-9999" /></label>
        <label className="block text-sm font-medium">Observações<textarea name="notes" className="field mt-2 min-h-20" maxLength={1000} /></label>
        <p className="text-xs text-slate-500">Informe pelo menos um contato: e-mail ou telefone.</p>
        <SubmitButton>Cadastrar cliente</SubmitButton>
      </form>
      <div className="space-y-6">
        <section className="surface overflow-hidden"><div className="flex items-center justify-between border-b border-slate-100 p-5"><h2 className="font-semibold">Carteira de clientes</h2><span className="text-sm text-slate-500">{customers?.length ?? 0}</span></div>
          {(customers ?? []).length === 0 ? <p className="p-8 text-center text-sm text-slate-500">Nenhum cliente cadastrado ainda.</p> : <div className="divide-y divide-slate-100">{customers?.map((c) => <article key={c.id} className="p-4"><p className="font-semibold">{c.name}</p><p className="mt-1 text-sm text-slate-500">{[c.email, c.phone].filter(Boolean).join(" · ") || "Sem contato"}</p>{c.notes && <p className="mt-2 text-xs text-slate-500">{c.notes}</p>}</article>)}</div>}
        </section>
        <section className="surface overflow-hidden"><div className="border-b border-slate-100 p-5"><h2 className="font-semibold">Solicitações da loja</h2><p className="mt-1 text-xs text-slate-500">Pedidos de contato enviados pela página pública. Ainda não são pagamentos.</p></div>
          {(inquiries ?? []).length === 0 ? <p className="p-8 text-center text-sm text-slate-500">Nenhuma solicitação recebida.</p> : <div className="divide-y divide-slate-100">{inquiries?.map((item: any) => <article key={item.id} className="p-4"><p className="font-semibold">{item.customer_name}</p><p className="mt-1 text-sm text-slate-500">{[item.email, item.phone].filter(Boolean).join(" · ")}</p><p className="mt-2 text-sm">Interesse: {item.products?.name ?? "Serviço não especificado"}</p>{item.message && <p className="mt-1 text-xs text-slate-500">{item.message}</p>}<p className="mt-2 text-xs text-slate-400">{new Date(item.created_at).toLocaleString("pt-BR")}</p></article>)}</div>}
        </section>
      </div>
    </div>
  </div>;
}
