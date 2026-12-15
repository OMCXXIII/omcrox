import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, Package, Settings, Store, Users, LogOut } from "lucide-react";
import { Brand } from "@/components/brand";
import { createClient } from "@/lib/supabase/server";

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

const links = [
  { href: "/dashboard", label: "Visão geral", icon: LayoutDashboard },
  { href: "/dashboard/loja", label: "Minha loja", icon: Store },
  { href: "/dashboard/servicos", label: "Produtos e serviços", icon: Package },
  { href: "/dashboard/clientes", label: "Clientes", icon: Users },
  { href: "/dashboard/configuracoes", label: "Configurações", icon: Settings }
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">
    <aside className="border-b border-slate-200 bg-white p-5 md:min-h-screen md:border-b-0 md:border-r">
      <Brand />
      <p className="mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
      <nav className="mt-3 flex gap-1 overflow-x-auto md:flex-col">
        {links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950"><Icon className="h-4 w-4" />{label}</Link>)}
      </nav>
      <form action={signOut} className="mt-8"><button className="flex items-center gap-3 px-3 py-2 text-sm text-slate-500 hover:text-slate-900"><LogOut className="h-4 w-4" /> Sair</button></form>
    </aside>
    <div className="min-w-0">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
        <div><p className="text-sm font-semibold">Painel de controle</p><p className="text-xs text-slate-500">{user.email}</p></div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Plano gratuito</span>
      </header>
      <main className="mx-auto max-w-7xl p-5 sm:p-8">{children}</main>
    </div>
  </div>;
}
