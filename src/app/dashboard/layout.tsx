import Link from "next/link";
import { getSession } from "@/lib/auth";
import { ALL_MENUS, UserRole } from "@/lib/rbac";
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

  const userRole = session.role as UserRole;
  const allowedMenus = ALL_MENUS.filter((menu) => menu.roles.includes(userRole));

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <aside className="w-full md:w-64 bg-emerald-900 text-white flex flex-col justify-between p-5 shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-wide">SI-GIZI CERDAS</h1>
          <div className="mt-2 p-2.5 bg-emerald-800/70 rounded-lg border border-emerald-700">
            <p className="text-xs font-semibold text-white truncate">{session.nama}</p>
            <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase bg-emerald-500 text-emerald-950 rounded">
              Role: {session.role}
            </span>
          </div>

          <nav className="mt-6 space-y-1">
            {allowedMenus.map((m) => (
              <Link
                key={m.href}
                href={m.href}
                className="block px-3.5 py-2 rounded-lg text-sm font-medium hover:bg-emerald-800 transition"
              >
                {m.name}
              </Link>
            ))}
          </nav>
        </div>

        <Link
          href="/"
          className="mt-6 text-xs text-emerald-300 hover:text-white border-t border-emerald-800 pt-4 block"
        >
          ← Keluar Aplikasi
        </Link>
      </aside>
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
