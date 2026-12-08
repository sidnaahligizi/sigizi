"use client";
import { useState, useEffect } from "react";

interface PasienOption {
  nik: string;
  nama: string;
  kategori: string;
}

export default function KonsultasiAntrianPage() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [pasienList, setPasienList] = useState<PasienOption[]>([]);
  const [nik, setNik] = useState("");
  const [nama, setNama] = useState("");

  async function load() {
    const [resAntri, resAll] = await Promise.all([
      fetch("/api/modul?tipe=antrian"),
      fetch("/api/modul?tipe=rekap_semua"),
    ]);
    if (resAntri.ok) setRows((await resAntri.json()).rows || []);
    if (resAll.ok) setPasienList((await resAll.json()).rows || []);
  }
  useEffect(() => {
    load();
  }, []);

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
      <form onSubmit={ambilAntrian} className="bg-white p-5 rounded-xl border space-y-3 text-sm">
        <div>
          <label className="text-xs font-semibold text-slate-600">Pilih Pasien Terdaftar (Isi Otomatis NIK &amp; Nama)</label>
          <select
            onChange={(e) => {
              const found = pasienList.find((p) => p.nik === e.target.value);
              if (found) {
                setNik(found.nik);
                setNama(found.nama);
              }
            }}
            className="w-full mt-1 p-2.5 border rounded-lg bg-white"
          >
            <option value="">-- Pilih Nama Pasien --</option>
            {pasienList.map((p, i) => (
              <option key={i} value={p.nik}>
                [{p.kategori}] {p.nama} — NIK: {p.nik}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <input required placeholder="NIK Pasien" value={nik} onChange={(e) => setNik(e.target.value)} className="p-2.5 border rounded flex-1" />
          <input required placeholder="Nama Pasien" value={nama} onChange={(e) => setNama(e.target.value)} className="p-2.5 border rounded flex-1" />
          <button type="submit" className="px-5 py-2.5 bg-emerald-600 text-white font-semibold rounded">Ambil Nomor Antrian</button>
        </div>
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
