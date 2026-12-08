"use client";
import { useState, useEffect, useMemo } from "react";

interface RemajaRow {
  id: string;
  nik_remaja: string;
  nama_remaja: string;
  sekolah: string;
  berat_badan: number;
  tinggi_badan: number;
  imt: number;
  kadar_hb: number;
  konsumsi_ttd_mingguan: number;
  aktivitas_fisik: string;
}

export default function MonitoringRemajaPage() {
  const [rows, setRows] = useState<RemajaRow[]>([]);
  const [filterRek, setFilterRek] = useState("SEMUA");
  const [search, setSearch] = useState("");
  const [selectedExisting, setSelectedExisting] = useState("BARU");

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
  useEffect(() => {
    load();
  }, []);

  function handlePilihNama(nik: string) {
    setSelectedExisting(nik);
    if (nik === "BARU") return;
    const found = rows.find((r) => r.nik_remaja === nik);
    if (found) {
      setForm({
        nik_remaja: found.nik_remaja,
        nama_remaja: found.nama_remaja,
        sekolah: found.sekolah,
        berat_badan: found.berat_badan,
        tinggi_badan: found.tinggi_badan,
        kadar_hb: found.kadar_hb,
        konsumsi_ttd_mingguan: Number(found.konsumsi_ttd_mingguan) === 1,
        aktivitas_fisik: found.aktivitas_fisik || "Sedang",
      });
    }
  }

  function getRekomendasiRemaja(r: RemajaRow) {
    if (Number(r.kadar_hb) < 12) {
      return { kode: "ANEMIA", label: "Anemia Remaja - Wajib TTD & Cek Hb Ulang", badge: "bg-red-100 text-red-800" };
    }
    if (Number(r.imt) < 18.5) {
      return { kode: "KURUS", label: "IMT Kurus - Edukasi Gizi Seimbang Tinggi Protein", badge: "bg-amber-100 text-amber-800" };
    }
    if (Number(r.imt) >= 25) {
      return { kode: "GEMUK", label: "Risiko Obesitas - Diet Sehat & Aktivitas Fisik", badge: "bg-purple-100 text-purple-800" };
    }
    return { kode: "NORMAL", label: "Normal - Lanjutkan TTD 1 Tablet/Minggu", badge: "bg-emerald-100 text-emerald-800" };
  }

  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      const matchSearch =
        r.nama_remaja.toLowerCase().includes(search.toLowerCase()) ||
        r.nik_remaja.includes(search) ||
        r.sekolah.toLowerCase().includes(search.toLowerCase());
      const rek = getRekomendasiRemaja(r);
      const matchRek = filterRek === "SEMUA" || rek.kode === filterRek;
      return matchSearch && matchRek;
    });
  }, [rows, search, filterRek]);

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
      <h2 className="text-2xl font-bold text-slate-800">
        Monitoring Remaja Putri, Konsumsi TTD &amp; Rekomendasi
      </h2>

      <form onSubmit={submit} className="bg-white p-5 rounded-xl border shadow-sm space-y-4 text-sm">
        <div>
          <label className="text-xs font-semibold text-slate-600">
            Pilih Nama Remaja Terdaftar (Isi Otomatis Identitas) atau Input Baru
          </label>
          <select
            value={selectedExisting}
            onChange={(e) => handlePilihNama(e.target.value)}
            className="w-full mt-1 p-2.5 border rounded-lg bg-white"
          >
            <option value="BARU">+ Input Remaja Baru</option>
            {Array.from(new Map(rows.map((item) => [item.nik_remaja, item])).values()).map((rem) => (
              <option key={rem.nik_remaja} value={rem.nik_remaja}>
                {rem.nama_remaja} — NIK: {rem.nik_remaja} ({rem.sekolah})
              </option>
            ))}
          </select>
        </div>

        <div className="grid md:grid-cols-4 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600">NIK Remaja</label>
            <input required value={form.nik_remaja} onChange={(e) => setForm({ ...form, nik_remaja: e.target.value })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Nama Remaja</label>
            <input required value={form.nama_remaja} onChange={(e) => setForm({ ...form, nama_remaja: e.target.value })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Nama Sekolah</label>
            <input required value={form.sekolah} onChange={(e) => setForm({ ...form, sekolah: e.target.value })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Berat Badan (kg)</label>
            <input type="number" step="0.1" value={form.berat_badan} onChange={(e) => setForm({ ...form, berat_badan: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Tinggi Badan (cm)</label>
            <input type="number" step="0.1" value={form.tinggi_badan} onChange={(e) => setForm({ ...form, tinggi_badan: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Kadar Hb (g/dL)</label>
            <input type="number" step="0.1" value={form.kadar_hb} onChange={(e) => setForm({ ...form, kadar_hb: Number(e.target.value) })} className="w-full mt-1 p-2 border rounded" />
          </div>
          <label className="flex items-center gap-2 p-2 pt-5">
            <input type="checkbox" checked={form.konsumsi_ttd_mingguan} onChange={(e) => setForm({ ...form, konsumsi_ttd_mingguan: e.target.checked })} />
            Minum TTD Minggu Ini
          </label>
          <div className="flex items-end">
            <button type="submit" className="w-full bg-emerald-600 text-white font-semibold rounded p-2.5">
              Simpan Data
            </button>
          </div>
        </div>
      </form>

      {/* Filter Pencarian & Rekomendasi Remaja */}
      <div className="bg-white p-4 rounded-xl border grid md:grid-cols-2 gap-3 text-sm">
        <input
          placeholder="Cari Nama, NIK, atau Sekolah..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-2 border rounded-lg"
        />
        <select
          value={filterRek}
          onChange={(e) => setFilterRek(e.target.value)}
          className="p-2 border rounded-lg bg-white font-medium text-emerald-800"
        >
          <option value="SEMUA">Filter Rekomendasi Remaja: Semua</option>
          <option value="ANEMIA">Anemia (Wajib TTD &amp; Cek Hb)</option>
          <option value="KURUS">IMT Kurus (Gizi Seimbang)</option>
          <option value="GEMUK">Risiko Obesitas (Diet &amp; Aktivitas)</option>
          <option value="NORMAL">Normal (Pertahankan)</option>
        </select>
      </div>

      {/* Tabel Data Remaja */}
      <div className="bg-white rounded-xl border overflow-x-auto">
        <table className="w-full text-xs text-left whitespace-nowrap">
          <thead className="bg-slate-100 uppercase">
            <tr>
              <th className="p-3">NIK &amp; Nama Remaja</th>
              <th className="p-3">Sekolah</th>
              <th className="p-3">IMT</th>
              <th className="p-3">Hb</th>
              <th className="p-3">TTD</th>
              <th className="p-3">Rekomendasi Tindak Lanjut</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredRows.map((r) => {
              const rek = getRekomendasiRemaja(r);
              return (
                <tr key={r.id}>
                  <td className="p-3">
                    <p className="font-bold text-slate-800">{r.nama_remaja}</p>
                    <p className="font-mono text-slate-500">{r.nik_remaja}</p>
                  </td>
                  <td className="p-3">{r.sekolah}</td>
                  <td className="p-3">{r.imt}</td>
                  <td className="p-3">{r.kadar_hb} g/dL</td>
                  <td className="p-3">{Number(r.konsumsi_ttd_mingguan) === 1 ? "Ya" : "Tidak"}</td>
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
