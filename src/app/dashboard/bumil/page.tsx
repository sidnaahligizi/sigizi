"use client";
import { useState, useEffect } from "react";

export default function MonitoringBumilPage() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [form, setForm] = useState({
    nik_bumil: "",
    nama_bumil: "",
    usia_kehamilan_minggu: 20,
    berat_badan: 52,
    lila: 22.5,
    kadar_hb: 10.5,
    jumlah_tablet_fe: 30,
    desa_kelurahan: "Kelurahan Lumpur",
  });

  async function load() {
    const res = await fetch("/api/modul?tipe=bumil");
    if (res.ok) setRows((await res.json()).rows || []);
  }
  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/modul", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipe: "bumil", ...form }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Monitoring Ibu Hamil (KEK &amp; Anemia)</h2>
      <form onSubmit={submit} className="bg-white p-5 rounded-xl border grid md:grid-cols-4 gap-3 text-sm">
        <input required placeholder="NIK Bumil" value={form.nik_bumil} onChange={(e) => setForm({ ...form, nik_bumil: e.target.value })} className="p-2 border rounded" />
        <input required placeholder="Nama Ibu Hamil" value={form.nama_bumil} onChange={(e) => setForm({ ...form, nama_bumil: e.target.value })} className="p-2 border rounded" />
        <input type="number" placeholder="Usia Hamil (mgg)" value={form.usia_kehamilan_minggu} onChange={(e) => setForm({ ...form, usia_kehamilan_minggu: Number(e.target.value) })} className="p-2 border rounded" />
        <input type="number" step="0.1" placeholder="BB (kg)" value={form.berat_badan} onChange={(e) => setForm({ ...form, berat_badan: Number(e.target.value) })} className="p-2 border rounded" />
        <input type="number" step="0.1" placeholder="LILA (cm)" value={form.lila} onChange={(e) => setForm({ ...form, lila: Number(e.target.value) })} className="p-2 border rounded" />
        <input type="number" step="0.1" placeholder="Kadar Hb (g/dL)" value={form.kadar_hb} onChange={(e) => setForm({ ...form, kadar_hb: Number(e.target.value) })} className="p-2 border rounded" />
        <input placeholder="Kelurahan" value={form.desa_kelurahan} onChange={(e) => setForm({ ...form, desa_kelurahan: e.target.value })} className="p-2 border rounded" />
        <button type="submit" className="bg-emerald-600 text-white font-semibold rounded p-2">Simpan Pemeriksaan</button>
      </form>
      <div className="bg-white rounded-xl border overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-xs uppercase">
            <tr><th className="p-3">Nama Bumil</th><th className="p-3">Usia Hamil</th><th className="p-3">LILA</th><th className="p-3">Hb</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="p-3 font-semibold">{String(r.nama_bumil)}</td>
                <td className="p-3">{String(r.usia_kehamilan_minggu)} mgg</td>
                <td className="p-3">{String(r.lila)} cm ({String(r.status_kek)})</td>
                <td className="p-3">{String(r.kadar_hb)} g/dL ({String(r.status_anemia)})</td>
                <td className="p-3 text-xs">{String(r.desa_kelurahan)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
