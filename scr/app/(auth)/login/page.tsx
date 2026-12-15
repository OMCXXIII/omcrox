import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { SubmitButton } from "@/components/submit-button";
import { createClient } from "@/lib/supabase/server";

async function signIn(formData: FormData) {
  "use server";
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/login?error=${encodeURIComponent("Não foi possível entrar. Confira seus dados.")}`);
  redirect("/dashboard");
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  return <main className="grid min-h-screen place-items-center px-5 py-12"><div className="w-full max-w-md">
    <Brand />
    <div className="surface mt-8 p-7"><h1 className="text-2xl font-bold">Acesse sua conta</h1><p className="mt-2 text-sm text-slate-500">Entre para administrar sua empresa.</p>
      {params.error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{params.error}</p>}
      <form action={signIn} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">E-mail<input className="field mt-2" type="email" name="email" required autoComplete="email" /></label>
        <label className="block text-sm font-medium">Senha<input className="field mt-2" type="password" name="password" required minLength={8} autoComplete="current-password" /></label>
        <SubmitButton>Entrar</SubmitButton>
      </form>
      <p className="mt-6 text-sm text-slate-500">Ainda não tem conta? <Link className="font-semibold text-blue-700" href="/cadastro">Criar conta</Link></p>
    </div>
  </div></main>;
}
