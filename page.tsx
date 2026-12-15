import Link from "next/link";
import { ArrowRight, CheckCircle2, CreditCard, Globe2, ShieldCheck, Store, Users } from "lucide-react";
import { Brand } from "@/components/brand";
import { PLANS } from "@/lib/plans";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
        <Brand />
        <nav className="flex items-center gap-3 text-sm">
          <Link href="#planos" className="hidden text-slate-600 sm:block">Planos</Link>
          <Link href="/login" className="button-secondary">Entrar</Link>
          <Link href="/cadastro" className="button-primary">Criar minha loja</Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-14 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:pt-24">
        <div>
          <span className="eyebrow">Sua estrutura digital, sem complicação</span>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-slate-950 sm:text-6xl">
            Seu negócio merece uma presença <span className="text-blue-700">profissional.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            Crie sua loja digital, apresente seus serviços e organize seus clientes em um só lugar. Comece gratuitamente.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/cadastro" className="button-primary">Começar gratuitamente <ArrowRight className="ml-2 h-4 w-4" /></Link>
            <Link href="#como-funciona" className="button-secondary">Conhecer a plataforma</Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Sem cartão para começar</span>
            <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Seus dados protegidos</span>
          </div>
        </div>
        <div className="surface overflow-hidden p-5 sm:p-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div><p className="text-sm font-semibold">Visão geral da loja</p><p className="text-xs text-slate-500">Exemplo ilustrativo</p></div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Loja publicada</span>
          </div>
          <div className="mt-6 rounded-2xl bg-gradient-to-br from-blue-950 to-blue-700 p-6 text-white">
            <p className="text-sm text-blue-100">Sua empresa</p>
            <h2 className="mt-2 text-2xl font-bold">Piscina Cristal</h2>
            <p className="mt-2 max-w-xs text-sm text-blue-100">Limpeza e manutenção com cuidado em cada detalhe.</p>
            <div className="mt-6 inline-flex rounded-lg bg-white px-4 py-2 text-sm font-semibold text-blue-900">Conhecer serviços</div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {[["Serviços", "Cadastre o que você oferece", Store], ["Clientes", "Organize seus contatos", Users], ["Pagamentos", "Prepare sua operação", CreditCard], ["Domínio", "Sua marca na internet", Globe2]].map(([title, desc, Icon]: any) => (
              <div key={title} className="rounded-xl border border-slate-100 p-4">
                <Icon className="h-5 w-5 text-blue-700" />
                <p className="mt-3 text-sm font-semibold">{title}</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="max-w-2xl"><span className="eyebrow">Como funciona</span><h2 className="mt-3 text-3xl font-bold tracking-tight">Tudo começa com a sua própria loja.</h2><p className="mt-3 text-slate-600">Cadastre seu negócio, publique seus serviços e compartilhe seu endereço digital com seus clientes.</p></div>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {[["01", "Crie sua empresa", "Configure o nome, segmento e identidade do seu negócio."], ["02", "Apresente seus serviços", "Cadastre produtos, serviços e informações para seus clientes."], ["03", "Compartilhe sua loja", "Envie seu link e acompanhe sua operação em um só lugar."]].map(([n, title, desc]) => <div key={n} className="rounded-2xl border border-slate-200 p-6"><span className="text-sm font-bold text-blue-700">{n}</span><h3 className="mt-4 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p></div>)}
          </div>
        </div>
      </section>

      <section id="planos" className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center"><span className="eyebrow">Planos</span><h2 className="mt-3 text-3xl font-bold tracking-tight">Comece no seu ritmo.</h2><p className="mt-3 text-slate-600">As opções futuras já estão apresentadas com transparência. Neste lançamento, somente o plano Gratuito está disponível.</p></div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PLANS.map((plan) => <article key={plan.key} className={`rounded-2xl border bg-white p-6 ${plan.enabled ? "border-blue-300 shadow-soft" : "border-slate-200 opacity-80"}`}>
            <div className="flex items-center justify-between"><h3 className="font-semibold">{plan.name}</h3><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${plan.enabled ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{plan.enabled ? "Disponível" : "Em breve"}</span></div>
            <p className="mt-4 text-3xl font-bold">{plan.priceLabel}</p><p className="mt-2 min-h-10 text-sm text-slate-500">{plan.description}</p>
            <ul className="mt-5 space-y-3">{plan.features.map((feature) => <li key={feature} className="flex gap-2 text-sm text-slate-600"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{feature}</li>)}</ul>
            {plan.enabled ? <Link href="/cadastro" className="button-primary mt-7 w-full">Começar grátis</Link> : <button disabled className="mt-7 w-full cursor-not-allowed rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-400">Disponível em breve</button>}
          </article>)}
        </div>
      </section>
      <footer className="border-t border-slate-200 bg-white py-8"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-5 text-sm text-slate-500 sm:flex-row"><Brand /><span>© {new Date().getFullYear()} Negócio. Todos os direitos reservados.</span></div></footer>
    </main>
  );
}
