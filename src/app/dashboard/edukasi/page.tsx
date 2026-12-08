"use client";
import { useState, useEffect } from "react";

interface MateriRow {
  id: string;
  judul: string;
  kategori: string;
  tipe_media: string;
  file_url: string;
  deskripsi: string;
}

// Fungsi Kompresi Gambar Otomatis di Browser (Target < 120 KB)
function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = String(event.target?.result);
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 800;
        const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.7);
        resolve(compressedDataUrl);
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}

export default function EdukasiKelasPage() {
  const [rows, setRows] = useState<MateriRow[]>([]);
  const [form, setForm] = useState({
    judul: "",
    kategori: "MPASI",
    tipe_media: "POSTER",
    file_url: "",
    gambar_kompres: "",
    deskripsi: "",
  });
  const [previewInfo, setPreviewInfo] = useState("");
  const [selectedMateri, setSelectedMateri] = useState<MateriRow | null>(null);

  async function load() {
    const res = await fetch("/api/modul?tipe=edukasi");
    if (res.ok) setRows((await res.json()).rows || []);
  }
  useEffect(() => {
    load();
  }, []);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImage(file);
    const sizeKb = Math.round((compressed.length * 3) / 4 / 1024);
    setForm((prev) => ({ ...prev, gambar_kompres: compressed }));
    setPreviewInfo(`Gambar berhasil dikompresi menjadi ${sizeKb} KB`);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.file_url && !form.gambar_kompres) {
      alert("Isi Link URL Materi atau upload gambar poster terlebih dahulu.");
      return;
    }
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
      gambar_kompres: "",
      deskripsi: "",
    });
    setPreviewInfo("");
    load();
  }

  function formatExternalUrl(url: string) {
    if (!url) return "#";
    if (url.startsWith("data:image") || url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }
    return `https://${url}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Edukasi Gizi Digital &amp; Kelas Gizi Online
        </h2>
        <p className="text-sm text-slate-500">
          Upload poster terkompresi otomatis atau tautkan materi video/artikel edukasi tanpa error 404.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="bg-white p-5 rounded-xl border shadow-sm grid md:grid-cols-2 gap-3 text-sm"
      >
        <div>
          <label className="text-xs font-semibold text-slate-600">Judul Materi / Resep PMT</label>
          <input
            required
            placeholder="Contoh: Menu MPASI Tinggi Protein Hewani"
            value={form.judul}
            onChange={(e) => setForm({ ...form, judul: e.target.value })}
            className="w-full mt-1 p-2.5 border rounded-lg"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">Kategori Topik</label>
          <select
            value={form.kategori}
            onChange={(e) => setForm({ ...form, kategori: e.target.value })}
            className="w-full mt-1 p-2.5 border rounded-lg bg-white"
          >
            <option value="MPASI">MPASI</option>
            <option value="ASI_EKSKLUSIF">ASI Eksklusif</option>
            <option value="STUNTING">Stunting</option>
            <option value="ANEMIA">Anemia</option>
            <option value="KEK">Ibu Hamil KEK</option>
            <option value="RESEP_PMT">Resep PMT Lokal</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">Jenis Media</label>
          <select
            value={form.tipe_media}
            onChange={(e) => setForm({ ...form, tipe_media: e.target.value })}
            className="w-full mt-1 p-2.5 border rounded-lg bg-white"
          >
            <option value="POSTER">Poster / Infografis (Gambar)</option>
            <option value="VIDEO">Video Edukasi</option>
            <option value="EBOOK">E-Book / Leaflet / Artikel</option>
            <option value="KELAS">Modul Kelas Online</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">
            Upload Gambar Poster (Otomatis Kompres)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="w-full mt-1 p-1.5 border rounded-lg text-xs"
          />
          {previewInfo && (
            <p className="text-[11px] text-emerald-700 font-semibold mt-1">{previewInfo}</p>
          )}
        </div>
        <div className="md:col-span-2">
          <label className="text-xs font-semibold text-slate-600">
            Atau Link URL Materi (YouTube / Google Drive / Website Blog Gizi)
          </label>
          <input
            placeholder="Contoh: https://sidnaahligizi.my.id"
            value={form.file_url}
            onChange={(e) => setForm({ ...form, file_url: e.target.value })}
            className="w-full mt-1 p-2.5 border rounded-lg"
          />
        </div>
        <div className="md:col-span-2">
          <label className="text-xs font-semibold text-slate-600">Ringkasan Materi</label>
          <input
            placeholder="Keterangan singkat isi materi edukasi..."
            value={form.deskripsi}
            onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
            className="w-full mt-1 p-2.5 border rounded-lg"
          />
        </div>
        <button
          type="submit"
          className="md:col-span-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg p-2.5"
        >
          Publikasikan Materi Edukasi
        </button>
      </form>

      {/* Daftar Kartu Materi */}
      <div className="grid md:grid-cols-3 gap-4">
        {rows.map((r) => {
          const isImage = String(r.file_url || "").startsWith("data:image");
          const validHref = formatExternalUrl(String(r.file_url || ""));

          return (
            <div key={r.id} className="bg-white p-4 rounded-xl border shadow-sm flex flex-col justify-between space-y-3">
              <div>
                <span className="text-[11px] font-bold px-2 py-0.5 bg-teal-100 text-teal-800 rounded">
                  {r.kategori} • {r.tipe_media}
                </span>
                {isImage && (
                  <img
                    src={r.file_url}
                    alt={r.judul}
                    className="w-full h-40 object-cover rounded-lg mt-2 border"
                  />
                )}
                <h3 className="font-bold text-slate-800 mt-2">{r.judul}</h3>
                <p className="text-xs text-slate-500 mt-1">{r.deskripsi}</p>
              </div>

              <div className="pt-2 border-t flex justify-between items-center">
                {isImage ? (
                  <button
                    type="button"
                    onClick={() => setSelectedMateri(r)}
                    className="text-xs font-semibold text-emerald-600 hover:underline"
                  >
                    Lihat Poster Penuh →
                  </button>
                ) : (
                  <a
                    href={validHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-emerald-600 hover:underline"
                  >
                    Buka Materi →
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Pratinjau Poster Penuh */}
      {selectedMateri && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-5 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-800">{selectedMateri.judul}</h3>
              <button
                type="button"
                onClick={() => setSelectedMateri(null)}
                className="text-slate-500 font-bold"
              >
                ✕
              </button>
            </div>
            <img
              src={selectedMateri.file_url}
              alt={selectedMateri.judul}
              className="w-full max-h-[70vh] object-contain rounded-lg"
            />
            <p className="text-xs text-slate-600">{selectedMateri.deskripsi}</p>
          </div>
        </div>
      )}
    </div>
  );
}
