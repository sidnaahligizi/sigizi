"use client";
import { useState, useEffect } from "react";

interface BalitaOption {
  id: string;
  nik_balita: string;
  nama_balita: string;
  nama_ibu: string;
  no_wa_ibu: string;
  desa_kelurahan: string;
  posyandu: string;
}

export default function MonitoringPmtPage() {
  const [balitaList, setBalitaList] = useState<BalitaOption[]>([]);
  const [selectedBalita, setSelectedBalita] = useState<BalitaOption | null>(null);
  const [menuPmt, setMenuPmt] = useState("Nasi Tim Ayam + Telur + Sayur Bayam");
  const [comstock, setComstock] = useState("0");
  const [bbMingguan, setBbMingguan] = useState("8.7");
  const [kirimWa, setKirimWa] = useState(true);
  const [foto, setFoto] = useState<File | null>(null);
  const [pesan, setPesan] = useState("");

  useEffect(() => {
    fetch("/api/balita")
      .then((r) => r.json())
      .then((d) => {
        const rows: BalitaOption[] = d.rows || [];
        setBalitaList(rows);
        if (rows.length > 0) setSelectedBalita(rows[0]);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBalita) return;

    const fd = new FormData();
    fd.append("balita_id", selectedBalita.id);
    fd.append("menu_pmt", menuPmt);
    fd.append("skala_comstock", comstock);
    fd.append("berat_badan_mingguan", bbMingguan);
    fd.append("kirim_wa", String(kirimWa));
    if (foto) fd.append("foto", foto);

    const res = await fetch("/api/pmt", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setPesan(`Tersimpan untuk ${selectedBalita.nama_balita}! Tingkat konsumsi: ${data.tingkat_konsumsi}%`);
    } else {
      setPesan(`Error: ${data.error}`);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">
        Monitoring PMT Lokal &amp; Visual Comstock
      </h2>
      {pesan && <div className="p-3 bg-emerald-50 text-emerald-800 rounded-lg text-sm">{pesan}</div>}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-600">Pilih Nama Balita</label>
          <select
            value={selectedBalita?.id || ""}
            onChange={(e) => {
              const found = balitaList.find((x) => x.id === e.target.value) || null;
              setSelectedBalita(found);
            }}
            className="w-full mt-1 p-2.5 border rounded-lg bg-white text-sm"
            required
          >
            {balitaList.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nama_balita} — NIK: {b.nik_balita} ({b.posyandu})
              </option>
            ))}
          </select>
        </div>

        {/* Kartu Identitas Otomatis Saat Nama Dipilih */}
        {selectedBalita && (
          <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-lg grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
            <div><span className="text-slate-500 block">NIK Balita</span><b>{selectedBalita.nik_balita}</b></div>
            <div><span className="text-slate-500 block">Nama Ibu</span><b>{selectedBalita.nama_ibu}</b></div>
            <div><span className="text-slate-500 block">Kelurahan / Posyandu</span><b>{selectedBalita.desa_kelurahan} / {selectedBalita.posyandu}</b></div>
            <div><span className="text-slate-500 block">No. WA Ibu</span><b>{selectedBalita.no_wa_ibu}</b></div>
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-slate-600">Menu PMT Lokal Hari Ini</label>
          <input value={menuPmt} onChange={(e) => setMenuPmt(e.target.value)} className="w-full mt-1 p-2.5 border rounded-lg" required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-600">Skala Visual Comstock (Sisa Makanan)</label>
            <select value={comstock} onChange={(e) => setComstock(e.target.value)} className="w-full mt-1 p-2.5 border rounded-lg bg-white">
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
