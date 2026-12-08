"use client";
import { useState } from "react";

export default function SkriningPage() {
  const [form, setForm] = useState({
    balita_id: "blt-1",
    nama: "Aisyah Putri",
    jenis_kelamin: "P",
    umur_bulan: 18,
    berat_badan: 8.5,
    tinggi_badan: 74.5,
    lila: 12.8,
    dapat_vit_a: true,
  });
  const [hasil, setHasil] = useState<any>(null);
  const [aiSaran, setAiSaran] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/skrining", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setHasil(data.hasil);

    // Panggil AI Assistant secara otomatis setelah skrining selesai
    const aiRes = await fetch("/api/ai-gizi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama: form.nama,
        umurBulan: form.umur_bulan,
        bb: form.berat_badan,
        tb: form.tinggi_badan,
        statusGizi: `${data.hasil.status_bb_u}, ${data.hasil.status_tb_u}, ${data.hasil.status_bb_tb}`,
      }),
    });
    const aiData = await aiRes.json();
    setAiSaran(aiData.rekomendasi);
  }

  return (
    <div className="max-w-4xl space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">
        Skrining Gizi Otomatis (Standar WHO)
      </h2>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl border shadow-sm grid md:grid-cols-2 gap-4"
      >
        <div>
          <label className="text-xs font-semibold text-slate-600">
            Umur (Bulan)
          </label>
          <input
            type="number"
            value={form.umur_bulan}
            onChange={(e) =>
              setForm({ ...form, umur_bulan: Number(e.target.value) })
            }
            className="w-full mt-1 p-2.5 border rounded-lg"
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">
            Jenis Kelamin
          </label>
          <select
            value={form.jenis_kelamin}
            onChange={(e) =>
              setForm({ ...form, jenis_kelamin: e.target.value })
            }
            className="w-full mt-1 p-2.5 border rounded-lg"
          >
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">
            Berat Badan (kg)
          </label>
          <input
            type="number"
            step="0.1"
            value={form.berat_badan}
            onChange={(e) =>
              setForm({ ...form, berat_badan: Number(e.target.value) })
            }
            className="w-full mt-1 p-2.5 border rounded-lg"
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">
            Tinggi / Panjang Badan (cm)
          </label>
          <input
            type="number"
            step="0.1"
            value={form.tinggi_badan}
            onChange={(e) =>
              setForm({ ...form, tinggi_badan: Number(e.target.value) })
            }
            className="w-full mt-1 p-2.5 border rounded-lg"
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">
            Lingkar Lengan Atas / LILA (cm)
          </label>
          <input
            type="number"
            step="0.1"
            value={form.lila}
            onChange={(e) =>
              setForm({ ...form, lila: Number(e.target.value) })
            }
            className="w-full mt-1 p-2.5 border rounded-lg"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full py-2.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700"
          >
            Hitung Status Gizi & Simpan
          </button>
        </div>
      </form>

      {hasil && (
        <div className="bg-white p-6 rounded-xl border border-emerald-200 space-y-4">
          <h3 className="font-bold text-lg text-emerald-800">
            Hasil Klasifikasi Antropometri WHO
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">BB/U (Z: {hasil.z_bb_u})</p>
              <p className="font-bold text-slate-800">{hasil.status_bb_u}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">TB/U (Z: {hasil.z_tb_u})</p>
              <p className="font-bold text-slate-800">{hasil.status_tb_u}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">
                BB/TB (Z: {hasil.z_bb_tb})
              </p>
              <p className="font-bold text-slate-800">{hasil.status_bb_tb}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">
                IMT/U (Z: {hasil.z_imt_u})
              </p>
              <p className="font-bold text-slate-800">{hasil.status_imt_u}</p>
            </div>
          </div>

          {aiSaran && (
            <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl">
              <p className="font-bold text-teal-900 text-sm mb-1">
                🤖 Rekomendasi AI Nutrition Assistant:
              </p>
              <pre className="whitespace-pre-wrap font-sans text-sm text-teal-800">
                {aiSaran}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
