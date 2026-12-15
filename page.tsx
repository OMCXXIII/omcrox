import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { SubmitButton } from "@/components/submit-button";
import { createClient } from "@/lib/supabase/server";

async function signUp(formData: FormData) {
  "use server";
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (fullName.length < 2 || password.length < 8) redirect("/cadastro?error=Confira+os+dados+informados.");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName }, emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback` }
  });

  if (error) redirect(`/cadastro?error=${encodeURIComponent("Não foi possível criar sua conta. Verifique os dados.")}`);
  if (data.session) redirect("/dashboard");
  redirect("/login?message=Confira+seu+e-mail+para+confirmar+o+cadastro.");
}

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  return <main className="grid min-h-screen place-items-center px-5 py-12"><div className="w-full max-w-md">
    <Brand />
    <div className="surface mt-8 p-7"><h1 className="text-2xl font-bold">Crie sua conta</h1><p className="mt-2 text-sm text-slate-500">Comece gratuitamente. Você poderá cadastrar sua empresa em seguida.</p>
      {params.error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{params.error}</p>}
      <form action={signUp} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">Seu nome<input className="field mt-2" name="fullName" required minLength={2} autoComplete="name" /></label>
        <label className="block text-sm font-medium">E-mail<input className="field mt-2" type="email" name="email" required autoComplete="email" /></label>
        <label className="block text-sm font-medium">Senha<input className="field mt-2" type="password" name="password" required minLength={8} autoComplete="new-password" /></label>
        <SubmitButton>Criar conta gratuita</SubmitButton>
      </form>
      <p className="mt-6 text-sm text-slate-500">Já tem conta? <Link className="font-semibold text-blue-700" href="/login">Entrar</Link></p>
    </div>
  </div></main>;
}
