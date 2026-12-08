"use client";
import { useState, useEffect } from "react";

export default function MonitoringRemajaPage() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [form, setForm] = useState({
    nik_remaja: "",
    nama_remaja: "",
    sekolah: "SMPN 1 Gresik",
    berat_badan: 45,
    tinggi_badan: 155,
    kadar_hb: 11.5,
    konsumsi_ttd_mingguan: true,
    aktivitas_fisik: "Sedang",
  });

  async function load() {
    const res = await fetch("/api/modul?tipe=remaja");
    if (res.ok) setRows((await res.json()).rows || []);
  }
  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/modul", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipe: "remaja", ...form }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Monitoring Remaja Putri &amp; Konsumsi TTD</h2>
      <form onSubmit={submit} className="bg-white p-5 rounded-xl border grid md:grid-cols-4 gap-3 text-sm">
        <input required placeholder="NIK Remaja" value={form.nik_remaja} onChange={(e) => setForm({ ...form, nik_remaja: e.target.value })} className="p-2 border rounded" />
        <input required placeholder="Nama Remaja" value={form.nama_remaja} onChange={(e) => setForm({ ...form, nama_remaja: e.target.value })} className="p-2 border rounded" />
        <input required placeholder="Nama Sekolah" value={form.sekolah} onChange={(e) => setForm({ ...form, sekolah: e.target.value })} className="p-2 border rounded" />
        <input type="number" step="0.1" placeholder="BB (kg)" value={form.berat_badan} onChange={(e) => setForm({ ...form, berat_badan: Number(e.target.value) })} className="p-2 border rounded" />
        <input type="number" step="0.1" placeholder="TB (cm)" value={form.tinggi_badan} onChange={(e) => setForm({ ...form, tinggi_badan: Number(e.target.value) })} className="p-2 border rounded" />
        <input type="number" step="0.1" placeholder="Hb (g/dL)" value={form.kadar_hb} onChange={(e) => setForm({ ...form, kadar_hb: Number(e.target.value) })} className="p-2 border rounded" />
        <label className="flex items-center gap-2 p-2">
          <input type="checkbox" checked={form.konsumsi_ttd_mingguan} onChange={(e) => setForm({ ...form, konsumsi_ttd_mingguan: e.target.checked })} />
          Minum TTD Minggu Ini
        </label>
        <button type="submit" className="bg-emerald-600 text-white font-semibold rounded p-2">Simpan Data</button>
      </form>
      <div className="bg-white rounded-xl border overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-xs uppercase">
            <tr><th className="p-3">Nama Remaja</th><th className="p-3">Sekolah</th><th className="p-3">IMT</th><th className="p-3">Hb</th><th className="p-3">TTD</th></tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="p-3 font-semibold">{String(r.nama_remaja)}</td>
                <td className="p-3">{String(r.sekolah)}</td>
                <td className="p-3">{String(r.imt)}</td>
                <td className="p-3">{String(r.kadar_hb)} g/dL</td>
                <td className="p-3">{Number(r.konsumsi_ttd_mingguan) === 1 ? "Ya" : "Tidak"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
