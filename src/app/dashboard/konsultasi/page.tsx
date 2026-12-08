"use client";
import { useState, useEffect } from "react";

export default function KonsultasiAntrianPage() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [nik, setNik] = useState("");
  const [nama, setNama] = useState("");

  async function load() {
    const res = await fetch("/api/modul?tipe=antrian");
    if (res.ok) setRows((await res.json()).rows || []);
  }
  useEffect(() => { load(); }, []);

  async function ambilAntrian(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/modul", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipe: "antrian", nik_pasien: nik, nama_pasien: nama }),
    });
    setNik("");
    setNama("");
    load();
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Sistem Antrian Klinik Gizi &amp; Konsultasi</h2>
      <form onSubmit={ambilAntrian} className="bg-white p-5 rounded-xl border flex flex-col md:flex-row gap-3 text-sm">
        <input required placeholder="NIK Pasien" value={nik} onChange={(e) => setNik(e.target.value)} className="p-2.5 border rounded flex-1" />
        <input required placeholder="Nama Pasien" value={nama} onChange={(e) => setNama(e.target.value)} className="p-2.5 border rounded flex-1" />
        <button type="submit" className="px-5 py-2.5 bg-emerald-600 text-white font-semibold rounded">Ambil Nomor Antrian</button>
      </form>
      <div className="grid md:grid-cols-3 gap-4">
        {rows.map((r, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border shadow-sm">
            <span className="text-xs font-bold px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded">{String(r.nomor_antrian)}</span>
            <p className="font-bold text-slate-800 mt-2">{String(r.nama_pasien)}</p>
            <p className="text-xs text-slate-500">NIK: {String(r.nik_pasien)} • Status: {String(r.status)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
