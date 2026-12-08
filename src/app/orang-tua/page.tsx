import { getSession } from "@/lib/auth";
import { db } from "@/lib/turso";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function OrangTuaPage() {
  const session = await getSession();
  if (!session || session.role !== "ORANG_TUA") {
    redirect("/");
  }

  const balitaRes = await db.execute({
    sql: "SELECT * FROM balita WHERE id = ?",
    args: [session.id],
  });
  const balita = balitaRes.rows[0];

  const riwayatRes = await db.execute({
    sql: "SELECT * FROM skrining_gizi WHERE balita_id = ? ORDER BY tanggal_ukur DESC",
    args: [session.id],
  });

  return (
    <div className="min-h-screen bg-emerald-50 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-emerald-700 text-white p-6 rounded-2xl shadow">
          <p className="text-xs uppercase tracking-wider opacity-80">
            Buku KIA & KMS Digital • SI-GIZI CERDAS
          </p>
          <h1 className="text-2xl font-bold mt-1">
            {String(balita.nama_balita)}
          </h1>
          <p className="text-sm opacity-90">
            NIK: {String(balita.nik_balita)} • Posyandu:{" "}
            {String(balita.posyandu)}
          </p>
        </div>

        {/* Jadwal Penting Anak */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white p-4 rounded-xl border text-center">
            <p className="text-xs text-slate-500">Jadwal Posyandu</p>
            <p className="font-bold text-emerald-700 mt-1">15 Des 2026</p>
          </div>
          <div className="bg-white p-4 rounded-xl border text-center">
            <p className="text-xs text-slate-500">Kapsul Vitamin A</p>
            <p className="font-bold text-blue-700 mt-1">Februari & Agustus</p>
          </div>
          <div className="bg-white p-4 rounded-xl border text-center">
            <p className="text-xs text-slate-500">Menu PMT Hari Ini</p>
            <p className="font-bold text-amber-700 mt-1">Nasi Tim Ayam</p>
          </div>
          <div className="bg-white p-4 rounded-xl border text-center">
            <p className="text-xs text-slate-500">Konsultasi Gizi</p>
            <p className="font-bold text-teal-700 mt-1">Chat Aktif</p>
          </div>
        </div>

        {/* Riwayat Pertumbuhan */}
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <h2 className="font-bold text-slate-800 mb-4">
            Riwayat Penimbangan & Status Gizi
          </h2>
          {riwayatRes.rows.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada data penimbangan tercatat.
            </p>
          ) : (
            <div className="space-y-3">
              {riwayatRes.rows.map((r) => (
                <div
                  key={String(r.id)}
                  className="p-4 bg-slate-50 rounded-lg border flex justify-between items-center"
                >
                  <div>
                    <p className="font-bold text-slate-800">
                      Umur {String(r.umur_bulan)} Bulan ({String(r.tanggal_ukur)})
                    </p>
                    <p className="text-sm text-slate-600">
                      BB: <b>{String(r.berat_badan)} kg</b> • TB:{" "}
                      <b>{String(r.tinggi_badan)} cm</b>
                    </p>
                  </div>
                  <div className="text-right text-xs space-y-1">
                    <span className="block px-2 py-1 bg-emerald-100 text-emerald-800 rounded font-semibold">
                      {String(r.status_bb_tb)}
                    </span>
                    <span className="block text-slate-500">
                      TB/U: {String(r.status_tb_u)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
