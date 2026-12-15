import Link from "next/link";
export default function NotFound() {
  return <main className="grid min-h-screen place-items-center px-5"><div className="text-center"><p className="text-sm font-semibold text-blue-700">404</p><h1 className="mt-2 text-3xl font-bold">Página não encontrada</h1><p className="mt-3 text-slate-500">O endereço pode estar incorreto ou a página não está disponível.</p><Link href="/" className="button-primary mt-6">Voltar ao início</Link></div></main>;
}
