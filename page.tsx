import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";
import { Brand } from "@/components/brand";
import { SubmitButton } from "@/components/submit-button";

type Props = { params: Promise<{ slug: string }> };

async function getStore(slug: string) {
  const supabase = await createClient();
  const { data: tenant } = await supabase.from("tenants").select("id,name,slug,segment,status").eq("slug", slug).eq("status", "active").maybeSingle();
  if (!tenant) return null;
  const [{ data: products }, { data: settings }] = await Promise.all([
    supabase.from("products").select("id,name,description,price_cents").eq("tenant_id", tenant.id).eq("active", true).order("created_at", { ascending: false }),
    supabase.from("tenant_settings").select("description,contact_email,contact_phone").eq("tenant_id", tenant.id).maybeSingle()
  ]);
  return { tenant, products: products ?? [], settings };
}

async function sendInquiry(formData: FormData) {
  "use server";
  const tenantId = String(formData.get("tenant_id") ?? "");
  const productId = String(formData.get("product_id") ?? "");
  const customerName = String(formData.get("customer_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const slug = String(formData.get("slug") ?? "");
  if (!tenantId || customerName.length < 2 || customerName.length > 120 || (!email && !phone) || message.length > 1000) redirect(`/loja/${slug}?error=Confira+seus+dados.`);
  const supabase = await createClient();
  const { data: tenant } = await supabase.from("tenants").select("id").eq("id", tenantId).eq("slug", slug).eq("status", "active").maybeSingle();
  if (!tenant) redirect("/");
  const { error } = await supabase.from("store_inquiries").insert({ tenant_id: tenantId, product_id: productId || null, customer_name: customerName, email: email || null, phone: phone || null, message: message || null });
  if (error) redirect(`/loja/${slug}?error=Não+foi+possível+enviar.+Tente+novamente.`);
  redirect(`/loja/${slug}?enviado=1`);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getStore(slug);
  if (!data) return { title: "Loja não encontrada", robots: { index: false, follow: false } };
  return { title: data.settings?.description ? `${data.tenant.name} — ${data.settings.description.slice(0, 100)}` : `${data.tenant.name} — serviços e produtos`, description: data.settings?.description || `Conheça os serviços e produtos de ${data.tenant.name}.`, openGraph: { title: data.tenant.name, description: data.settings?.description || `Conheça a loja ${data.tenant.name}.`, type: "website" } };
}

export default async function StorefrontPage({ params, searchParams }: Props & { searchParams: Promise<{ error?: string; enviado?: string }> }) {
  const { slug } = await params;
  const query = await searchParams;
  const data = await getStore(slug);
  if (!data) notFound();
  return <main className="min-h-screen bg-white">
    <header className="border-b border-slate-100"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5"><Brand /><span className="text-xs text-slate-500">Loja digital</span></div></header>
    <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 px-5 py-20 text-white"><div className="mx-auto max-w-6xl"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">Conheça nosso trabalho</p><h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">{data.tenant.name}</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-blue-100">{data.settings?.description || "Conheça nossos serviços e entre em contato para encontrar a melhor solução para você."}</p>{data.settings?.contact_phone && <p className="mt-6 text-sm text-blue-100">Contato: {data.settings.contact_phone}</p>}</div></section>
    <section className="mx-auto max-w-6xl px-5 py-16"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Nosso catálogo</p><h2 className="mt-2 text-3xl font-bold">Serviços e produtos</h2></div><Link href="/login" className="text-sm font-semibold text-blue-700">Área administrativa</Link></div>
      {query.enviado && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Solicitação enviada! O estabelecimento recebeu seu interesse e poderá entrar em contato. Nenhum pagamento foi realizado.</p>}
      {query.error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{query.error}</p>}
      {data.products.length === 0 ? <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500">Esta loja está sendo preparada. Em breve teremos novidades.</div> : <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.products.map((product) => <article key={product.id} className="rounded-2xl border border-slate-200 p-6"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">Disponível</span><h3 className="mt-4 text-lg font-semibold">{product.name}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">{product.description}</p><p className="mt-5 text-xl font-bold">{formatCurrency(product.price_cents)}</p><form action={sendInquiry} className="mt-5 space-y-3 border-t border-slate-100 pt-5"><input type="hidden" name="tenant_id" value={data.tenant.id} /><input type="hidden" name="product_id" value={product.id} /><input type="hidden" name="slug" value={slug} /><p className="text-sm font-semibold">Tenho interesse</p><label className="block text-xs font-medium text-slate-600">Seu nome<input name="customer_name" className="field mt-1" required minLength={2} maxLength={120} /></label><label className="block text-xs font-medium text-slate-600">E-mail<input name="email" type="email" className="field mt-1" /></label><label className="block text-xs font-medium text-slate-600">Telefone / WhatsApp<input name="phone" className="field mt-1" placeholder="(21) 99999-9999" /></label><label className="block text-xs font-medium text-slate-600">Mensagem (opcional)<textarea name="message" className="field mt-1 min-h-16" maxLength={1000} /></label><p className="text-xs text-slate-400">Informe e-mail ou telefone. Esta etapa registra apenas um pedido de contato.</p><SubmitButton>Solicitar contratação</SubmitButton></form></article>)}</div>}
    </section>
    <footer className="border-t border-slate-100 py-8 text-center text-xs text-slate-500">Tecnologia por Negócio.</footer>
  </main>;
}
