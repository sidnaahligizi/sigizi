"use client";
import { useState } from "react";

export default function AiAssistantPage() {
  const [nama, setNama] = useState("");
  const [umur, setUmur] = useState("18");
  const [bb, setBb] = useState("8.4");
  const [tb, setTb] = useState("74.0");
  const [statusGizi, setStatusGizi] = useState("BB Kurang, Pendek (Stunting)");
  const [keluhan, setKeluhan] = useState("Nafsu makan menurun 1 minggu terakhir");
  const [copied, setCopied] = useState(false);

  const generatedPrompt = `Bertindaklah sebagai Ahli Gizi Puskesmas di Indonesia. Bantu kader posyandu memberikan analisis dan edukasi praktis untuk balita berikut:
- Nama Balita: ${nama || "Balita"}
- Umur: ${umur} bulan
- Berat Badan: ${bb} kg | Tinggi Badan: ${tb} cm
- Status Antropometri WHO: ${statusGizi}
- Keluhan / Kondisi Tambahan: ${keluhan}

Berikan jawaban terstruktur dengan bahasa yang mudah dipahami ibu balita:
1. Penjelasan singkat kondisi status gizi anak saat ini.
2. Rekomendasi 3 menu PMT Lokal / MPASI tinggi protein hewani dan zat besi menggunakan bahan pangan lokal murah.
3. Tips pemberian makan (feeding rules) dan edukasi untuk orang tua.
4. Kapan anak harus segera dirujuk ke Puskesmas atau dokter.`;

  function handleBukaGemini() {
    navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    const url = `https://gemini.google.com/app?q=${encodeURIComponent(generatedPrompt)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          AI Assistant Gizi (Terhubung Langsung ke Akun Gemini Anda)
        </h2>
        <p className="text-sm text-slate-500">
          Gunakan akun Google Gemini pribadi masing-masing petugas secara gratis tanpa konfigurasi API Key server.
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-600">Nama Balita / Pasien</label>
            <input
              type="text"
              placeholder="Contoh: Ananda Putri"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="w-full mt-1 p-2.5 border rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Umur (Bulan)</label>
            <input
              type="number"
              value={umur}
              onChange={(e) => setUmur(e.target.value)}
              className="w-full mt-1 p-2.5 border rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Berat Badan (kg)</label>
            <input
              type="text"
              value={bb}
              onChange={(e) => setBb(e.target.value)}
              className="w-full mt-1 p-2.5 border rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Tinggi Badan (cm)</label>
            <input
              type="text"
              value={tb}
              onChange={(e) => setTb(e.target.value)}
              className="w-full mt-1 p-2.5 border rounded-lg text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-600">Status Gizi Hasil Skrining WHO</label>
          <input
            type="text"
            value={statusGizi}
            onChange={(e) => setStatusGizi(e.target.value)}
            className="w-full mt-1 p-2.5 border rounded-lg text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-600">Keluhan / Riwayat Makan</label>
          <input
            type="text"
            value={keluhan}
            onChange={(e) => setKeluhan(e.target.value)}
            className="w-full mt-1 p-2.5 border rounded-lg text-sm"
          />
        </div>

        <div className="p-4 bg-slate-50 rounded-lg border">
          <p className="text-xs font-semibold text-slate-500 mb-2">
            Pratinjau Instruksi Konsultasi Gizi:
          </p>
          <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700">
            {generatedPrompt}
          </pre>
        </div>

        <button
          type="button"
          onClick={handleBukaGemini}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition"
        >
          {copied
            ? "Prompt Tersalin! Membuka Akun Gemini Anda..."
            : "Salin & Konsultasikan di Akun Gemini Saya"}
        </button>
      </div>
    </div>
  );
}
