"use client";
import { useState, useEffect } from "react";

interface ChatMessage {
  sender: "user" | "ai";
  text: string;
}

export default function AiAssistantInPage() {
  const [personalKey, setPersonalKey] = useState("");
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [pertanyaan, setPertanyaan] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "ai",
      text: "Halo! Saya Asisten Gizi Cerdas. Silakan tanya seputar interpretasi Z-Score WHO, menu PMT Lokal tinggi protein hewani, penanganan balita GTM, Ibu Hamil KEK/Anemia, atau edukasi Posyandu langsung di sini.",
    },
  ]);

  useEffect(() => {
    const saved = localStorage.getItem("sigizi_personal_gemini_key");
    if (saved) setPersonalKey(saved);
  }, []);

  function savePersonalKey(val: string) {
    setPersonalKey(val);
    localStorage.setItem("sigizi_personal_gemini_key", val);
  }

  function generateJawabanLokal(q: string): string {
    const text = q.toLowerCase();
    if (text.includes("stunting") || text.includes("pendek")) {
      return `Rekomendasi Intervensi Balita Stunting / Pendek:\n1. Prioritaskan protein hewani setiap kali makan (telur, ikan bandeng/kembung, hati ayam, daging) minimal 2 jenis per hari.\n2. Berikan PMT Lokal padat energi dan protein selama 56-90 hari dengan pemantauan berat badan setiap minggu.\n3. Pastikan asupan zink, zat besi, dan vitamin A terpenuhi serta cek riwayat infeksi berulang (ISPA/diare).\n4. Rujuk ke Dokter Spesialis Anak jika Z-Score TB/U < -3 SD (Sangat Pendek).`;
    }
    if (text.includes("bumil") || text.includes("kek") || text.includes("anemia")) {
      return `Tatalaksana Ibu Hamil KEK (LILA < 23.5 cm) & Anemia (Hb < 11 g/dL):\n1. Tambahkan 1 porsi makan utama atau PMT Bumil berprotein tinggi (500 kkal, 15-20g protein/hari).\n2. Konsumsi Tablet Tambah Darah (TTD) minimal 90 tablet selama kehamilan, diminum malam hari bersama air putih/jeruk (hindari teh/kopi).\n3. Pantau kenaikan berat badan trimester II dan III minimal 0.4 - 0.5 kg per minggu.`;
    }
    if (text.includes("pmt") || text.includes("menu") || text.includes("mpasi")) {
      return `Inspirasi Menu PMT Lokal Pesisir & Padat Gizi:\n1. Nasi Tim Bandeng Labu Kuning (tinggi Omega-3, protein hewani, dan beta-karoten).\n2. Nugget Ayam Hati Bayam Kukus (tinggi zat besi heme untuk cegah anemia).\n3. Bola-Bola Kentang Telur Puyuh Keju (padat kalori untuk kejar tumbuh berat badan).\nCatatan: Selalu ukur sisa makanan menggunakan skala Visual Comstock (0%, 25%, 50%, 75%, 100%).`;
    }
    return `Analisis Asisten Gizi Cerdas:\n1. Lakukan pengukuran antropometri ulang dengan alat terkalibrasi (infantometer/microtoise & timbangan digital).\n2. Evaluasi pola makan 24 jam terakhir (jumlah porsi, tekstur sesuai usia, dan frekuensi protein hewani).\n3. Berikan konseling gizi terarah kepada ibu/pengasuh dan jadwalkan penimbangan ulang 2 minggu ke depan.`;
  }

  async function handleKirim(e: React.FormEvent) {
    e.preventDefault();
    if (!pertanyaan.trim()) return;

    const userText = pertanyaan.trim();
    setPertanyaan("");
    setMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setLoading(true);

    try {
      if (personalKey.trim()) {
        // Menggunakan API Key pribadi akun masing-masing langsung dari browser
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${personalKey.trim()}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Anda adalah Ahli Gizi Puskesmas di aplikasi SI-GIZI CERDAS. Jawab singkat, praktis, dan terstruktur: ${userText}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        const data = await res.json();
        const reply =
          data.candidates?.[0]?.content?.parts?.[0]?.text ||
          generateJawabanLokal(userText);
        setMessages((prev) => [...prev, { sender: "ai", text: reply }]);
      } else {
        // Mode Asisten Klinis Terintegrasi Langsung Tanpa API Key
        await new Promise((r) => setTimeout(r, 400));
        const reply = generateJawabanLokal(userText);
        setMessages((prev) => [...prev, { sender: "ai", text: reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: generateJawabanLokal(userText) },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Tanya AI Assistant Gizi
          </h2>
          <p className="text-sm text-slate-500">
            Konsultasi gizi cepat langsung di dalam halaman tanpa berpindah tab.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowKeyBox(!showKeyBox)}
          className="text-xs px-3 py-1.5 border rounded-lg bg-white hover:bg-slate-50 text-slate-600"
        >
          {personalKey ? "Key Gemini Pribadi Aktif" : "Atur Key Gemini Pribadi (Opsional)"}
        </button>
      </div>

      {showKeyBox && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-2">
          <p className="font-semibold text-amber-900">
            Opsional: Masukkan API Key Google AI Studio milik akun pribadi Anda (tersimpan hanya di browser perangkat Anda):
          </p>
          <input
            type="password"
            placeholder="AIzaSy..."
            value={personalKey}
            onChange={(e) => savePersonalKey(e.target.value)}
            className="w-full p-2 border rounded bg-white"
          />
        </div>
      )}

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {[
          "Menu PMT Lokal untuk balita stunting usia 18 bulan",
          "Penanganan Ibu Hamil KEK dan Anemia",
          "Cara edukasi ibu jika anak GTM (Gerakan Tutup Mulut)",
        ].map((contoh) => (
          <button
            key={contoh}
            type="button"
            onClick={() => setPertanyaan(contoh)}
            className="text-xs px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full hover:bg-emerald-100"
          >
            {contoh}
          </button>
        ))}
      </div>

      {/* Kotak Chat Langsung */}
      <div className="bg-white border rounded-xl shadow-sm flex flex-col h-[420px]">
        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[82%] p-3.5 rounded-2xl text-sm whitespace-pre-wrap ${
                  m.sender === "user"
                    ? "bg-emerald-600 text-white rounded-br-none"
                    : "bg-slate-100 text-slate-800 rounded-bl-none"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <p className="text-xs text-slate-400 italic">Asisten Gizi sedang menyusun jawaban...</p>
          )}
        </div>

        <form onSubmit={handleKirim} className="p-3 border-t flex gap-2">
          <input
            type="text"
            placeholder="Ketik pertanyaan gizi atau kondisi pasien di sini..."
            value={pertanyaan}
            onChange={(e) => setPertanyaan(e.target.value)}
            className="flex-1 px-4 py-2.5 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-lg"
          >
            Kirim
          </button>
        </form>
      </div>
    </div>
  );
}
