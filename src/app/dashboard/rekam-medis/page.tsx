"use client";
import { useState, useEffect } from "react";

export default function RekamMedisGiziPage() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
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
    const res = await fetch("/api/modul?tipe=ncp");
    if (res.ok) setRows((await res.json()).rows || []);
  }
  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/modul", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipe: "ncp", ...form }),
    });
    setForm({ pasien_id: "", kategori_pasien: "BALITA", asesmen: "", diagnosis_gizi: "", intervensi_gizi: "", konseling: "", rencana_follow_up: "" });
    load();
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Rekam Medis Gizi Digital (ADIME / NCP)</h2>
      <form onSubmit={submit} className="bg-white p-5 rounded-xl border grid md:grid-cols-2 gap-3 text-sm">
        <input required placeholder="NIK / Nama Pasien" value={form.pasien_id} onChange={(e) => setForm({ ...form, pasien_id: e.target.value })} className="p-2 border rounded" />
        <select value={form.kategori_pasien} onChange={(e) => setForm({ ...form, kategori_pasien: e.target.value })} className="p-2 border rounded">
          <option value="BALITA">Balita</option>
          <option value="BUMIL">Ibu Hamil</option>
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
            <p><b>Diagnosis Gizi:</b> {String(r.diagnosis_gizi)}</p>
            <p><b>Intervensi:</b> {String(r.intervensi_gizi)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
