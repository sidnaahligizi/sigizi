"use client";
import { useState, useEffect } from "react";

interface PasienOption {
  nik: string;
  nama: string;
  kategori: string;
  wilayah: string;
  status_utama?: string;
}

export default function RekamMedisGiziPage() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [pasienList, setPasienList] = useState<PasienOption[]>([]);
  const [selectedPasien, setSelectedPasien] = useState<PasienOption | null>(null);

  const [form, setForm] = useState({
    pasien_id: "",
    kategori_pasien: "BALITA",
    asesmen: "",
    diagnosis_gizi: "",
    intervensi_gizi: "",
    konseling: "",
    rencana_follow_up: "",
  });

  async function load() {
    const [resNcp, resAll] = await Promise.all([
      fetch("/api/modul?tipe=ncp"),
      fetch("/api/modul?tipe=rekap_semua"),
    ]);
    if (resNcp.ok) setRows((await resNcp.json()).rows || []);
    if (resAll.ok) {
      const all: PasienOption[] = (await resAll.json()).rows || [];
      setPasienList(all);
    }
  }
  useEffect(() => {
    load();
  }, []);

  function pilihPasien(nik: string) {
    const found = pasienList.find((p) => p.nik === nik) || null;
    setSelectedPasien(found);
    if (found) {
      setForm((prev) => ({
        ...prev,
        pasien_id: `${found.nama} (${found.nik})`,
        kategori_pasien: found.kategori,
        asesmen: found.status_utama ? `Status terakhir: ${found.status_utama}` : "",
      }));
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/modul", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipe: "ncp", ...form }),
    });
    setForm({ pasien_id: "", kategori_pasien: "BALITA", asesmen: "", diagnosis_gizi: "", intervensi_gizi: "", konseling: "", rencana_follow_up: "" });
    setSelectedPasien(null);
    load();
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Rekam Medis Gizi Digital (ADIME / NCP)</h2>

      <form onSubmit={submit} className="bg-white p-5 rounded-xl border grid md:grid-cols-2 gap-3 text-sm">
        <div className="md:col-span-2">
          <label className="text-xs font-semibold text-slate-600">
            Pilih Nama Pasien (Balita / Ibu Hamil / Remaja)
          </label>
          <select
            value={selectedPasien?.nik || ""}
            onChange={(e) => pilihPasien(e.target.value)}
            className="w-full mt-1 p-2.5 border rounded-lg bg-white"
          >
            <option value="">-- Pilih Nama Pasien untuk Mengisi Identitas Otomatis --</option>
            {pasienList.map((p, idx) => (
              <option key={idx} value={p.nik}>
                [{p.kategori}] {p.nama} — NIK: {p.nik} ({p.wilayah})
              </option>
            ))}
          </select>
        </div>

        <input required placeholder="NIK / Nama Pasien" value={form.pasien_id} onChange={(e) => setForm({ ...form, pasien_id: e.target.value })} className="p-2 border rounded" />
        <select value={form.kategori_pasien} onChange={(e) => setForm({ ...form, kategori_pasien: e.target.value })} className="p-2 border rounded bg-white">
          <option value="BALITA">Balita</option>
          <option value="IBU_HAMIL">Ibu Hamil</option>
          <option value="REMAJA">Remaja</option>
          <option value="UMUM">Pasien Umum</option>
        </select>
        <textarea required placeholder="Asesmen Gizi (Antropometri, Biokimia, Klinis, Riwayat Makan)" value={form.asesmen} onChange={(e) => setForm({ ...form, asesmen: e.target.value })} className="p-2 border rounded" />
        <textarea required placeholder="Diagnosis Gizi (PES: Problem - Etiologi - Signs/Symptoms)" value={form.diagnosis_gizi} onChange={(e) => setForm({ ...form, diagnosis_gizi: e.target.value })} className="p-2 border rounded" />
        <textarea required placeholder="Intervensi Gizi & Preskripsi Diet" value={form.intervensi_gizi} onChange={(e) => setForm({ ...form, intervensi_gizi: e.target.value })} className="p-2 border rounded" />
        <textarea placeholder="Catatan Konseling & Monitoring Evaluasi" value={form.konseling} onChange={(e) => setForm({ ...form, konseling: e.target.value })} className="p-2 border rounded" />
        <button type="submit" className="md:col-span-2 bg-emerald-600 text-white font-semibold rounded p-2.5">Simpan Rekam Medis Gizi</button>
      </form>

      <div className="space-y-3">
        {rows.map((r, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border text-sm space-y-1">
            <p className="font-bold text-emerald-800">{String(r.pasien_id)} ({String(r.kategori_pasien)})</p>
            <p><b>Asesmen:</b> {String(r.asesmen)}</p>
            <p><b>Diagnosis Gizi:</b> {String(r.diagnosis_gizi)}</p>
            <p><b>Intervensi:</b> {String(r.intervensi_gizi)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
