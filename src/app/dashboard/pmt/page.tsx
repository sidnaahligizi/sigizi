"use client";
import { useState } from "react";

export default function MonitoringPmtPage() {
  const [balitaId, setBalitaId] = useState("blt-1");
  const [menuPmt, setMenuPmt] = useState("Nasi Tim Ayam + Telur + Sayur Bayam");
  const [comstock, setComstock] = useState("0");
  const [bbMingguan, setBbMingguan] = useState("8.7");
  const [kirimWa, setKirimWa] = useState(true);
  const [foto, setFoto] = useState<File | null>(null);
  const [pesan, setPesan] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData();
    fd.append("balita_id", balitaId);
    fd.append("menu_pmt", menuPmt);
    fd.append("skala_comstock", comstock);
    fd.append("berat_badan_mingguan", bbMingguan);
    fd.append("kirim_wa", String(kirimWa));
    if (foto) fd.append("foto", foto);

    const res = await fetch("/api/pmt", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setPesan(`Tersimpan! Tingkat konsumsi anak: ${data.tingkat_konsumsi}%`);
    } else {
      setPesan(`Error: ${data.error}`);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">
        Monitoring PMT Lokal & Visual Comstock
      </h2>
      {pesan && <div className="p-3 bg-emerald-50 text-emerald-800 rounded-lg text-sm">{pesan}</div>}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-600">ID Balita</label>
          <input value={balitaId} onChange={(e) => setBalitaId(e.target.value)} className="w-full mt-1 p-2.5 border rounded-lg" required />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">Menu PMT Lokal Hari Ini</label>
          <input value={menuPmt} onChange={(e) => setMenuPmt(e.target.value)} className="w-full mt-1 p-2.5 border rounded-lg" required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-600">Skala Visual Comstock (Sisa Makanan)</label>
            <select value={comstock} onChange={(e) => setComstock(e.target.value)} className="w-full mt-1 p-2.5 border rounded-lg">
              <option value="0">0% Sisa (Habis 100%)</option>
              <option value="25">25% Sisa (Dimakan 75%)</option>
              <option value="50">50% Sisa (Dimakan 50%)</option>
              <option value="75">75% Sisa (Dimakan 25%)</option>
              <option value="100">100% Sisa (Tidak Dimakan 0%)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Berat Badan Mingguan (kg)</label>
            <input type="number" step="0.1" value={bbMingguan} onChange={(e) => setBbMingguan(e.target.value)} className="w-full mt-1 p-2.5 border rounded-lg" />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">Foto Bukti Konsumsi Makanan</label>
          <input type="file" accept="image/*" onChange={(e) => setFoto(e.target.files?.[0] || null)} className="w-full mt-1 text-sm" />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={kirimWa} onChange={(e) => setKirimWa(e.target.checked)} />
          Kirim WA Reminder otomatis ke orang tua
        </label>
        <button type="submit" className="w-full py-3 bg-emerald-600 text-white font-semibold rounded-lg">
          Simpan Monitoring PMT
        </button>
      </form>
    </div>
  );
}
