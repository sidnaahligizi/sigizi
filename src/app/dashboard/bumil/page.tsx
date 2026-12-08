"use client";
import { useState, useEffect, useMemo } from "react";

interface BumilRow {
  id: string;
  nik_bumil: string;
  nama_bumil: string;
  usia_kehamilan_minggu: number;
  berat_badan: number;
  lila: number;
  kadar_hb: number;
  status_kek: string;
  status_anemia: string;
  jumlah_tablet_fe: number;
  desa_kelurahan: string;
  tanggal_periksa: string;
}

export default function MonitoringBumilPage() {
  const [rows, setRows] = useState<BumilRow[]>([]);
  const [filterRek, setFilterRek] = useState("SEMUA");
  const [search, setSearch] = useState("");
  const [selectedExisting, setSelectedExisting] = useState("BARU");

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
  useEffect(() => {
    load();
  }, []);

  function handlePilihNama(nik: string) {
    setSelectedExisting(nik);
    if (nik === "BARU") return;
    const found = rows.find((r) => r.nik_bumil === nik);
    if (found) {
      setForm({
        nik_bumil: found.nik_bumil,
        nama_bumil: found.nama_bumil,
        usia_kehamilan_minggu: found.usia_kehamilan_minggu,
        berat_badan: found.berat_badan,
        lila: found.lila,
        kadar_hb: found.kadar_hb,
        jumlah_tablet_fe: found.jumlah_tablet_fe || 30,
        desa_kelurahan: found.desa_kelurahan,
      });
    }
  }

  function getRekomendasiBumil(r: BumilRow) {
    if (r.status_kek === "KEK" && r.status_anemia === "Anemia") {
      return { kode: "KEK_ANEMIA", label: "PMT Bumil KEK + TTD Dosis Terapi", badge: "bg-red-100 text-red-800" };
    }
    if (r.status_kek === "KEK") {
      return { kode: "KEK", label: "Wajib PMT Pemulihan Ibu Hamil 90 Hari", badge: "bg-amber-100 text-amber-800" };
    }
    if (r.status_anemia === "Anemia") {
      return { kode: "ANEMIA", label: "Suplementasi TTD + Konseling Zat Besi", badge: "bg-orange-100 text-orange-800" };
    }
    return { kode: "NORMAL", label: "Normal - Lanjutkan TTD Rutin", badge: "bg-emerald-100 text-emerald-800" };
  }

  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      const matchSearch =
        r.nama_bumil.toLowerCase().includes(search.toLowerCase()) ||
        r.nik_bumil.includes(search);
      const rek = getRekomendasiBumil(r);
      const matchRek = filterRek === "SEMUA" || rek.kode === filterRek;
      return matchSearch && matchRek;
    });
  }, [rows, search, filterRek]);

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
      <h2 className="text-2xl font-bold text-slate-800">
        Monitoring Ibu Hamil (KEK, Anemia &amp; Rekomendasi)
      </h2>

      {/* Form Input dengan Dropdown Pilih Nama Bumil Terdaftar */}
      <form onSubmit={submit} className="bg-white p-5 rounded-xl border shadow-sm space-y-4 text-sm">
        <div>
          <label className="text-xs font-semibold text-slate-600">
            Pilih Nama Ibu Hamil Terdaftar (Untuk Isi Otomatis Identitas) atau Input Baru
          </label>
          <select
            value={selectedExisting}
            onChange={(e) => handlePilihNama(e.target.value)}
            className="w-full mt-1 p-2.5 border rounded-lg bg-white"
          >
            <option value="BARU">+ Input Ibu Hamil Baru</option>
            {Array.from(new Map(rows.map((item) => [item.nik_bumil, item])).values()).map((b) => (
              <option key={b.nik_bumil} value={b.nik_bumil}>
                {b.nama_bumil} — NIK: {b.nik_bumil} ({b.desa_kelurahan})
              </option>
            ))}
          </select>
        </div>

        <div className="grid md:grid-cols-4 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600">NIK Ibu Hamil</label>
            <input required value={form.nik_bumil} onChange={(e) => setForm({ ...form, nik_bumil: e.target.value })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Nama Ibu Hamil</label>
            <input required value={form.nama_bumil} onChange={(e) => setForm({ ...form, nama_bumil: e.target.value })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Usia Kehamilan (Minggu)</label>
            <input type="number" value={form.usia_kehamilan_minggu} onChange={(e) => setForm({ ...form, usia_kehamilan_minggu: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Berat Badan (kg)</label>
            <input type="number" step="0.1" value={form.berat_badan} onChange={(e) => setForm({ ...form, berat_badan: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">LILA (cm)</label>
            <input type="number" step="0.1" value={form.lila} onChange={(e) => setForm({ ...form, lila: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Kadar Hb (g/dL)</label>
            <input type="number" step="0.1" value={form.kadar_hb} onChange={(e) => setForm({ ...form, kadar_hb: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Desa / Kelurahan</label>
            <input value={form.desa_kelurahan} onChange={(e) => setForm({ ...form, desa_kelurahan: e.target.value })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <div className="flex items-end">
            <button type="submit" className="w-full bg-emerald-600 text-white font-semibold rounded p-2.5">
              Simpan Pemeriksaan
            </button>
          </div>
        </div>
      </form>

      {/* Filter Pencarian & Rekomendasi Ibu Hamil */}
      <div className="bg-white p-4 rounded-xl border grid md:grid-cols-2 gap-3 text-sm">
        <input
          placeholder="Cari Nama atau NIK Ibu Hamil..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-2 border rounded-lg"
        />
        <select
          value={filterRek}
          onChange={(e) => setFilterRek(e.target.value)}
          className="p-2 border rounded-lg bg-white font-medium text-emerald-800"
        >
          <option value="SEMUA">Filter Rekomendasi Bumil: Semua</option>
          <option value="KEK_ANEMIA">Prioritas KEK + Anemia (PMT + TTD)</option>
          <option value="KEK">Risiko KEK (Wajib PMT Bumil)</option>
          <option value="ANEMIA">Anemia (Terapi TTD)</option>
          <option value="NORMAL">Normal (Pertahankan)</option>
        </select>
      </div>

      {/* Tabel Data Ibu Hamil */}
      <div className="bg-white rounded-xl border overflow-x-auto">
        <table className="w-full text-xs text-left whitespace-nowrap">
          <thead className="bg-slate-100 uppercase">
            <tr>
              <th className="p-3">NIK &amp; Nama Bumil</th>
              <th className="p-3">Kelurahan</th>
              <th className="p-3">Usia Hamil</th>
              <th className="p-3">BB</th>
              <th className="p-3">LILA</th>
              <th className="p-3">Kadar Hb</th>
              <th className="p-3">Rekomendasi Tindak Lanjut</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredRows.map((r) => {
              const rek = getRekomendasiBumil(r);
              return (
                <tr key={r.id}>
                  <td className="p-3">
                    <p className="font-bold text-slate-800">{r.nama_bumil}</p>
                    <p className="font-mono text-slate-500">{r.nik_bumil}</p>
                  </td>
                  <td className="p-3">{r.desa_kelurahan}</td>
                  <td className="p-3">{r.usia_kehamilan_minggu} mgg</td>
                  <td className="p-3">{r.berat_badan} kg</td>
                  <td className="p-3">{r.lila} cm ({r.status_kek})</td>
                  <td className="p-3">{r.kadar_hb} g/dL ({r.status_anemia})</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded font-semibold ${rek.badge}`}>
                      {rek.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
