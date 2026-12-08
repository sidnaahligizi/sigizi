import { db } from "@/lib/turso";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const totalBalita = await db.execute("SELECT COUNT(*) as total FROM balita");
  const stunting = await db.execute(
    "SELECT COUNT(*) as total FROM skrining_gizi WHERE status_tb_u LIKE '%Pendek%'"
  );
  const giziKurang = await db.execute(
    "SELECT COUNT(*) as total FROM skrining_gizi WHERE status_bb_tb IN ('Gizi Kurang', 'Gizi Buruk')"
  );
  const pmtAktif = await db.execute(
    "SELECT COUNT(DISTINCT balita_id) as total FROM monitoring_pmt"
  );

  const stats = [
    {
      label: "Total Balita Terdata",
      val: Number(totalBalita.rows[0]?.total || 0),
      color: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      label: "Kasus Stunting (TB/U)",
      val: Number(stunting.rows[0]?.total || 0),
      color: "bg-red-50 text-red-700 border-red-200",
    },
    {
      label: "Gizi Kurang / Buruk",
      val: Number(giziKurang.rows[0]?.total || 0),
      color: "bg-amber-50 text-amber-700 border-amber-200",
    },
    {
      label: "Penerima PMT Lokal Aktif",
      val: Number(pmtAktif.rows[0]?.total || 0),
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Dashboard Program Gizi & Capaian SPM
          </h2>
          <p className="text-sm text-slate-500">
            Data real-time terintegrasi dari seluruh Posyandu & Puskesmas
          </p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-emerald-600 text-white text-sm rounded-lg font-medium hover:bg-emerald-700">
            Export Laporan Excel / PDF
          </button>
        </div>
      </div>

      {/* Kartu Indikator Utama */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className={`p-5 rounded-xl border ${s.color}`}>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
              {s.label}
            </p>
            <p className="text-3xl font-extrabold mt-2">{s.val}</p>
          </div>
        ))}
      </div>

      {/* Ringkasan Modul Lintas Siklus Hidup */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <h3 className="font-bold text-slate-800 mb-2">
            Capaian Indikator SPM Gizi
          </h3>
          <ul className="space-y-3 text-sm">
            <li className="flex justify-between">
              <span>Cakupan Vitamin A</span>
              <span className="font-bold text-emerald-600">94.2%</span>
            </li>
            <li className="flex justify-between">
              <span>ASI Eksklusif (0-6 Bulan)</span>
              <span className="font-bold text-emerald-600">81.5%</span>
            </li>
            <li className="flex justify-between">
              <span>Ibu Hamil KEK Mendapat PMT</span>
              <span className="font-bold text-amber-600">88.0%</span>
            </li>
            <li className="flex justify-between">
              <span>Remaja Putri Konsumsi TTD</span>
              <span className="font-bold text-blue-600">79.4%</span>
            </li>
          </ul>
        </div>

        <div className="bg-white p-6 rounded-xl border shadow-sm md:col-span-2">
          <h3 className="font-bold text-slate-800 mb-2">
            Status Wilayah Prioritas (GIS Otomatis)
          </h3>
          <div className="grid grid-cols-3 gap-3 mt-4 text-center">
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
              <span className="text-2xl">🟢</span>
              <p className="font-bold text-emerald-800 mt-1">Zona Aman</p>
              <p className="text-xs text-emerald-600">Prevalensi < 5%</p>
            </div>
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
              <span className="text-2xl">🟡</span>
              <p className="font-bold text-amber-800 mt-1">Zona Risiko</p>
              <p className="text-xs text-amber-600">Prevalensi 5% - 14%</p>
            </div>
            <div className="p-4 rounded-lg bg-red-50 border border-red-200">
              <span className="text-2xl">🔴</span>
              <p className="font-bold text-red-800 mt-1">Zona Prioritas</p>
              <p className="text-xs text-red-600">Prevalensi ≥ 15%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
