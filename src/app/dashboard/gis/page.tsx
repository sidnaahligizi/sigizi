import { db } from "@/lib/turso";

export const dynamic = "force-dynamic";

export default async function GisWilayahPage() {
  const res = await db.execute("SELECT * FROM gis_wilayah ORDER BY total_stunting DESC");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          GIS Peta Wilayah Prioritas Masalah Gizi
        </h2>
        <p className="text-sm text-slate-500">
          Pemetaan otomatis status kerawanan gizi per desa/kelurahan berdasarkan data Turso.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {res.rows.map((w) => {
          const zona = String(w.status_zona);
          const badge =
            zona === "PRIORITAS"
              ? "bg-red-100 text-red-800 border-red-300"
              : zona === "RISIKO"
              ? "bg-amber-100 text-amber-800 border-amber-300"
              : "bg-emerald-100 text-emerald-800 border-emerald-300";

          return (
            <div key={String(w.id)} className={`p-5 rounded-xl border ${badge}`}>
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg">{String(w.desa_kelurahan)}</h3>
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-white/80">
                  {zona}
                </span>
              </div>
              <div className="mt-4 text-sm space-y-1">
                <p>Total Balita: <b>{String(w.total_balita)}</b></p>
                <p>Stunting: <b>{String(w.total_stunting)}</b> | Gizi Kurang: <b>{String(w.total_gizi_kurang)}</b></p>
                <p className="text-xs opacity-75 pt-1">
                  Koordinat: {String(w.latitude)}, {String(w.longitude)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
