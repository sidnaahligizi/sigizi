"use client";
import { useState, useEffect } from "react";

interface BalitaOption {
  id: string;
  nik_balita: string;
  nama_balita: string;
  jenis_kelamin: string;
  tanggal_lahir: string;
  posyandu: string;
}

export default function SkriningPage() {
  const [balitaList, setBalitaList] = useState<BalitaOption[]>([]);
  const [form, setForm] = useState({
    balita_id: "",
    nama: "",
    jenis_kelamin: "P",
    umur_bulan: 12,
    berat_badan: 8.5,
    tinggi_badan: 74.5,
    lila: 13.0,
    dapat_vit_a: true,
  });
  const [hasil, setHasil] = useState<Record<string, string | number> | null>(null);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    fetch("/api/balita")
      .then((r) => r.json())
      .then((d) => {
        const rows: BalitaOption[] = d.rows || [];
        setBalitaList(rows);
        if (rows.length > 0) {
          pilihBalita(rows[0]);
        }
      });
  }, []);

  function hitungUmurBulan(tglLahir: string) {
    const lahir = new Date(tglLahir);
    const now = new Date();
    const diff =
      (now.getFullYear() - lahir.getFullYear()) * 12 +
      (now.getMonth() - lahir.getMonth());
    return Math.max(0, Math.min(60, diff));
  }

  function pilihBalita(b: BalitaOption) {
    setForm((prev) => ({
      ...prev,
      balita_id: b.id,
      nama: b.nama_balita,
      jenis_kelamin: b.jenis_kelamin,
      umur_bulan: hitungUmurBulan(b.tanggal_lahir),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/skrining", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      setHasil(data.hasil);
      setSavedMsg("Hasil skrining WHO tersimpan ke Turso dan otomatis memperbarui rekomendasi di Data Pasien.");
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">
        Skrining Gizi Otomatis (Standar WHO)
      </h2>

      {savedMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-sm">
          {savedMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl border shadow-sm grid md:grid-cols-2 gap-4"
      >
        <div className="md:col-span-2">
          <label className="text-xs font-semibold text-slate-600">
            Pilih Nama Balita dari Database
          </label>
          <select
            value={form.balita_id}
            onChange={(e) => {
              const found = balitaList.find((x) => x.id === e.target.value);
              if (found) pilihBalita(found);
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

        <div>
          <label className="text-xs font-semibold text-slate-600">
            Umur (Bulan - Otomatis dari Tgl Lahir)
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
            Hitung Status Gizi &amp; Simpan
          </button>
        </div>
      </form>

      {hasil && (
        <div className="bg-white p-6 rounded-xl border border-emerald-200 space-y-4">
          <h3 className="font-bold text-lg text-emerald-800">
            Hasil Klasifikasi Antropometri WHO ({form.nama})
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
        </div>
      )}
    </div>
  );
}
