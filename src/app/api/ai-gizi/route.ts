import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { nama, umurBulan, bb, tb, statusGizi } = await req.json();

  const prompt = `Anda adalah Ahli Gizi Puskesmas pada aplikasi SI-GIZI CERDAS.
Berikan analisis singkat, praktis, dan empatik untuk kader posyandu terkait balita berikut:
- Nama: ${nama}
- Umur: ${umurBulan} bulan
- Berat Badan: ${bb} kg, Tinggi Badan: ${tb} cm
- Hasil Skrining WHO: ${statusGizi}

Berikan output terstruktur:
1. Ringkasan Status Gizi
2. Saran Menu PMT Lokal / MPASI Harian (bahan murah & mudah didapat)
3. Poin Edukasi untuk Orang Tua
4. Rekomendasi Jadwal Kontrol`;

  if (!process.env.GEMINI_API_KEY) {
    // Fallback cerdas jika API Key belum dipasang
    return NextResponse.json({
      rekomendasi: `1. Status Gizi: ${statusGizi}. Perlu pemantauan pertumbuhan rutin tiap bulan.\n2. Saran Menu PMT Lokal: Nasi Tim Ayam Hati + Telur Puyuh + Sayur Bayam (tinggi protein hewani & zat besi).\n3. Edukasi Orang Tua: Berikan makan 3x utama + 2x selingan padat gizi, hindari jajanan manis.\n4. Jadwal Kontrol: Timbang ulang dalam 14 hari di Posyandu/Puskesmas.`,
    });
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  const data = await res.json();
  const text =
    data.candidates?.[0]?.content?.parts?.[0]?.text ||
    "Gagal memuat rekomendasi AI.";
  return NextResponse.json({ rekomendasi: text });
}
