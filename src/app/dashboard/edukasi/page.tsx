"use client";
import { useState, useEffect } from "react";

export default function EdukasiKelasPage() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [form, setForm] = useState({
    judul: "",
    kategori: "MPASI",
    tipe_media: "POSTER",
    file_url: "",
    deskripsi: "",
  });

  async function load() {
    const res = await fetch("/api/modul?tipe=edukasi");
    if (res.ok) setRows((await res.json()).rows || []);
  }
  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/modul", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipe: "edukasi", ...form }),
    });
    setForm({
      judul: "",
      kategori: "MPASI",
      tipe_media: "POSTER",
      file_url: "",
      deskripsi: "",
    });
    load();
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">
        Edukasi Gizi Digital &amp; Kelas Gizi Online
      </h2>
      <form
        onSubmit={submit}
        className="bg-white p-5 rounded-xl border grid md:grid-cols-2 gap-3 text-sm"
      >
        <input
          required
          placeholder="Judul Materi / Resep PMT"
          value={form.judul}
          onChange={(e) => setForm({ ...form, judul: e.target.value })}
          className="p-2 border rounded"
        />
        <select
          value={form.kategori}
          onChange={(e) => setForm({ ...form, kategori: e.target.value })}
          className="p-2 border rounded"
        >
          <option value="MPASI">MPASI</option>
          <option value="ASI_EKSKLUSIF">ASI Eksklusif</option>
          <option value="STUNTING">Stunting</option>
          <option value="ANEMIA">Anemia</option>
          <option value="KEK">Ibu Hamil KEK</option>
          <option value="RESEP_PMT">Resep PMT Lokal</option>
        </select>
        <select
          value={form.tipe_media}
          onChange={(e) => setForm({ ...form, tipe_media: e.target.value })}
          className="p-2 border rounded"
        >
          <option value="POSTER">Poster / Infografis</option>
          <option value="VIDEO">Video Edukasi</option>
          <option value="EBOOK">E-Book / Leaflet</option>
          <option value="KELAS">Modul Kelas Online</option>
        </select>
        <input
          required
          placeholder="Link URL Materi (YouTube / Google Drive / R2)"
          value={form.file_url}
          onChange={(e) => setForm({ ...form, file_url: e.target.value })}
          className="p-2 border rounded"
        />
        <input
          placeholder="Ringkasan Materi"
          value={form.deskripsi}
          onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
          className="p-2 border rounded md:col-span-2"
        />
        <button
          type="submit"
          className="md:col-span-2 bg-emerald-600 text-white font-semibold rounded p-2"
        >
          Publikasikan Materi Edukasi
        </button>
      </form>
      <div className="grid md:grid-cols-3 gap-4">
        {rows.map((r, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border space-y-2">
            <span className="text-[11px] font-bold px-2 py-0.5 bg-teal-100 text-teal-800 rounded">
              {String(r.kategori)} • {String(r.tipe_media)}
            </span>
            <h3 className="font-bold text-slate-800">{String(r.judul)}</h3>
            <p className="text-xs text-slate-500">{String(r.deskripsi)}</p>
            <a
              href={String(r.file_url)}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs font-semibold text-emerald-600 hover:underline"
            >
              Buka Materi →
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
