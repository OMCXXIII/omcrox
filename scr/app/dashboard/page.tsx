import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Package, Plus, Store, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: memberships } = await supabase
    .from("tenant_members")
    .select("role, tenants(id, name, slug, plan, status)")
    .order("created_at", { ascending: true });

  const tenants = (memberships ?? []).map((m: any) => m.tenants).filter(Boolean);

  if (tenants.length === 0) {
    return <div className="mx-auto max-w-2xl py-12 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-blue-50 text-blue-700"><Store /></div>
      <h1 className="mt-6 text-2xl font-bold">Vamos cadastrar sua empresa?</h1>
      <p className="mt-3 text-slate-600">Crie sua primeira loja digital e comece a organizar seus serviços e clientes.</p>
      <Link href="/dashboard/nova-empresa" className="button-primary mt-7"><Plus className="mr-2 h-4 w-4" /> Cadastrar empresa</Link>
    </div>;
  }

  const tenant = tenants[0];
  const [{ count: productCount }, { count: customerCount }] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }).eq("tenant_id", tenant.id),
    supabase.from("customers").select("*", { count: "exact", head: true }).eq("tenant_id", tenant.id)
  ]);

  return <div>
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow">Visão geral</p><h1 className="mt-2 text-3xl font-bold">{tenant.name}</h1><p className="mt-2 text-sm text-slate-500">Acompanhe e organize sua operação.</p></div><Link href="/dashboard/nova-empresa" className="button-secondary">Adicionar empresa</Link></div>
    <div className="mt-8 grid gap-4 sm:grid-cols-3">
      {[{ label: "Produtos e serviços", value: productCount ?? 0, icon: Package }, { label: "Clientes cadastrados", value: customerCount ?? 0, icon: Users }, { label: "Plano atual", value: "Gratuito", icon: Store }].map(({ label, value, icon: Icon }) => <div key={label} className="surface p-5"><Icon className="h-5 w-5 text-blue-700" /><p className="mt-4 text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>)}
    </div>
    <div className="mt-8 grid gap-5 lg:grid-cols-2">
      <section className="surface p-6"><h2 className="font-semibold">Sua loja digital</h2><p className="mt-2 text-sm text-slate-500">Compartilhe sua página com clientes e apresente seus serviços.</p><p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">/{tenant.slug}</p><Link href={`/loja/${tenant.slug}`} target="_blank" className="mt-4 inline-flex items-center text-sm font-semibold text-blue-700">Visualizar loja <ArrowRight className="ml-2 h-4 w-4" /></Link></section>
      <section className="surface p-6"><h2 className="font-semibold">Próximos passos</h2><ul className="mt-4 space-y-3 text-sm text-slate-600"><li>• Adicione seus primeiros serviços.</li><li>• Cadastre informações de contato.</li><li>• Compartilhe o link da sua loja.</li></ul><Link href="/dashboard/servicos" className="button-primary mt-5">Cadastrar serviço</Link></section>
    </div>
  </div>;
}
