import Link from "next/link";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 font-bold tracking-tight ${light ? "text-white" : "text-slate-900"}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-700 text-sm font-black text-white">N</span>
      <span>Negócio<span className="text-blue-600">.</span></span>
    </Link>
  );
}
