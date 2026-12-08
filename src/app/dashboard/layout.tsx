import Link from "next/link";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role === "ORANG_TUA") {
    redirect("/");
  }

  const menus = [
    { name: "Dashboard & SPM", href: "/dashboard" },
    { name: "Skrining Gizi WHO", href: "/dashboard/skrining" },
    { name: "Monitoring PMT Lokal", href: "/dashboard/pmt" },
    { name: "GIS Peta Wilayah", href: "/dashboard/gis" },
    { name: "AI Assistant Gizi", href: "/dashboard/ai-assistant" },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="w-64 bg-emerald-900 text-white flex flex-col justify-between p-5">
        <div>
          <h1 className="text-xl font-bold tracking-wide">SI-GIZI CERDAS</h1>
          <p className="text-xs text-emerald-300 mt-1">
            {session.nama} ({session.role})
          </p>
          <nav className="mt-8 space-y-2">
            {menus.map((m) => (
              <Link
                key={m.href}
                href={m.href}
                className="block px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-800 transition"
              >
                {m.name}
              </Link>
            ))}
          </nav>
        </div>
        <Link
          href="/"
          className="text-xs text-emerald-300 hover:text-white border-t border-emerald-800 pt-4"
        >
          ← Keluar Aplikasi
        </Link>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
