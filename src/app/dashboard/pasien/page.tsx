"use client";
import { useState, useEffect, useMemo } from "react";

interface BalitaRow {
  id: string;
  nik_balita: string;
  nama_balita: string;
  jenis_kelamin: string;
  tanggal_lahir: string;
  nama_ibu: string;
  nik_ibu: string;
  no_wa_ibu: string;
  alamat: string;
  desa_kelurahan: string;
  posyandu: string;
  last_ukur?: string;
  last_umur?: number;
  last_bb?: number;
  last_tb?: number;
  last_lila?: number;
  z_bb_u?: number;
  last_bb_u?: string;
  z_tb_u?: number;
  last_tb_u?: string;
  z_bb_tb?: number;
  last_bb_tb?: string;
  z_imt_u?: number;
  last_imt_u?: string;
  dapat_vit_a?: number;
  asi_eksklusif?: number;
  avg_pmt?: number;
  total_kunjungan?: number;
}

const EMPTY_FORM = {
  id: "",
  nik_balita: "",
  nama_balita: "",
  jenis_kelamin: "L",
  tanggal_lahir: "",
  nama_ibu: "",
  nik_ibu: "",
  no_wa_ibu: "628",
  alamat: "",
  desa_kelurahan: "Kelurahan Lumpur",
  posyandu: "Posyandu Melati 1",
};

function getRekomendasiOtomatis(b: BalitaRow) {
  if (!b.last_bb_tb && !b.last_tb_u) {
    return {
      kategori: "BELUM_SKRINING",
      label: "Jadwalkan Skrining Awal",
      badge: "bg-slate-100 text-slate-700 border-slate-300",
      tindakan: "Lakukan pengukuran BB, TB/PB, dan LILA di Posyandu terdekat.",
      menuPmt: "Edukasi MPASI/makanan keluarga bergizi seimbang sesuai usia.",
    };
  }

  const isStunting = (b.last_tb_u || "").toLowerCase().includes("pendek");
  const isWasting =
    (b.last_bb_tb || "").includes("Gizi Kurang") ||
    (b.last_bb_tb || "").includes("Gizi Buruk");
  const isUnderweight = (b.last_bb_u || "").includes("Kurang");
  const isObesitas =
    (b.last_bb_tb || "").includes("Obesitas") ||
    (b.last_bb_tb || "").includes("Gizi Lebih");

  if (isWasting && isStunting) {
    return {
      kategori: "PRIORITAS_UTAMA",
      label: "Intervensi Intensif + Rujuk Puskesmas",
      badge: "bg-red-100 text-red-800 border-red-300",
      tindakan:
        "Wajib PMT Lokal 90 hari, pemantauan BB mingguan, konseling NCP Ahli Gizi, dan pemeriksaan dokter Puskesmas.",
      menuPmt:
        "Nasi Tim Bandeng/Ayam Hati + Telur Puyuh + Sayur Bayam + Puding Labu Kuning (tinggi protein hewani & zat besi).",
    };
  }

  if (isWasting || isUnderweight) {
    return {
      kategori: "PMT_LOKAL",
      label: "Pemberian PMT Lokal Pemulihan",
      badge: "bg-amber-100 text-amber-800 border-amber-300",
      tindakan:
        "Berikan PMT Lokal padat energi-protein selama 56 hari dan pantau tingkat konsumsi via Visual Comstock.",
      menuPmt:
        "Bola-bola Kentang Ayam Keju, Nugget Ikan Kukus, dan Bubur Kacang Hijau Telur.",
    };
  }

  if (isStunting) {
    return {
      kategori: "CEGAH_STUNTING",
      label: "Intervensi Protein Hewani & Sanitasi",
      badge: "bg-orange-100 text-orange-800 border-orange-300",
      tindakan:
        "Pastikan 2 jenis protein hewani setiap hari, suplementasi Vitamin A & Zink, serta evaluasi riwayat infeksi.",
      menuPmt:
        "Pepes Ikan Bandeng Tanpa Duri, Sup Telur Puyuh Wortel, dan Biskuit Ikan Labu Kuning.",
    };
  }

  if (isObesitas) {
    return {
      kategori: "EDUKASI_DIET",
      label: "Konseling Pengaturan Pola Makan",
      badge: "bg-purple-100 text-purple-800 border-purple-300",
      tindakan:
        "Batasi minuman manis/kemasan, tingkatkan sayur-buah dan aktivitas fisik bermain aktif 60 menit/hari.",
      menuPmt:
        "Selingan buah potong segar (pepaya, pisang, jeruk) tanpa gula tambahan.",
    };
  }

  return {
    kategori: "PERTAHANKAN",
    label: "Gizi Baik - Pertahankan & Pantau Rutin",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-300",
    tindakan:
      "Lanjutkan pemantauan tumbuh kembang setiap bulan di Posyandu dan lengkapi imunisasi/Vitamin A.",
    menuPmt:
      "Makanan keluarga beragam (isi piringku balita) dengan sumber protein hewani harian.",
  };
}

export default function DataPasienPage() {
  const [list, setList] = useState<BalitaRow[]>([]);
  const [search, setSearch] = useState("");
  const [filterKelurahan, setFilterKelurahan] = useState("SEMUA");
  const [filterPosyandu, setFilterPosyandu] = useState("SEMUA");
  const [filterRekomendasi, setFilterRekomendasi] = useState("SEMUA");

  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [notif, setNotif] = useState("");

  // State Modal Rekomendasi Pasien
  const [selectedRekom, setSelectedRekom] = useState<BalitaRow | null>(null);
  const [aiResponse, setAiResponse] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);

  async function fetchData() {
    const res = await fetch("/api/balita");
    if (res.ok) {
      const data = await res.json();
      setList(data.rows || []);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  const kelurahanOptions = useMemo(() => {
    const set = new Set(list.map((b) => b.desa_kelurahan).filter(Boolean));
    return ["SEMUA", ...Array.from(set)];
  }, [list]);

  const posyanduOptions = useMemo(() => {
    const set = new Set(list.map((b) => b.posyandu).filter(Boolean));
    return ["SEMUA", ...Array.from(set)];
  }, [list]);

  // Hitung jumlah per kategori rekomendasi untuk kartu filter cepat
  const summaryKategori = useMemo(() => {
    const counts = {
      SEMUA: list.length,
      PRIORITAS_UTAMA: 0,
      PMT_LOKAL: 0,
      CEGAH_STUNTING: 0,
      EDUKASI_DIET: 0,
      PERTAHANKAN: 0,
      BELUM_SKRINING: 0,
    };
    list.forEach((b) => {
      const rek = getRekomendasiOtomatis(b);
      counts[rek.kategori as keyof typeof counts]++;
    });
    return counts;
  }, [list]);

  const filteredList = useMemo(() => {
    return list.filter((b) => {
      const matchSearch =
        b.nama_balita.toLowerCase().includes(search.toLowerCase()) ||
        b.nik_balita.includes(search) ||
        b.nama_ibu.toLowerCase().includes(search.toLowerCase()) ||
        (b.alamat || "").toLowerCase().includes(search.toLowerCase());
      const matchKel =
        filterKelurahan === "SEMUA" || b.desa_kelurahan === filterKelurahan;
      const matchPos =
        filterPosyandu === "SEMUA" || b.posyandu === filterPosyandu;
      const rek = getRekomendasiOtomatis(b);
      const matchRek =
        filterRekomendasi === "SEMUA" || rek.kategori === filterRekomendasi;
      return matchSearch && matchKel && matchPos && matchRek;
    });
  }, [list, search, filterKelurahan, filterPosyandu, filterRekomendasi]);

  function openTambah() {
    setForm(EMPTY_FORM);
    setIsEdit(false);
    setShowModal(true);
  }

  function openEdit(row: BalitaRow) {
    setForm({
      id: row.id,
      nik_balita: row.nik_balita,
      nama_balita: row.nama_balita,
      jenis_kelamin: row.jenis_kelamin,
      tanggal_lahir: row.tanggal_lahir,
      nama_ibu: row.nama_ibu,
      nik_ibu: row.nik_ibu,
      no_wa_ibu: row.no_wa_ibu,
      alamat: row.alamat || "",
      desa_kelurahan: row.desa_kelurahan,
      posyandu: row.posyandu,
    });
    setIsEdit(true);
    setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const method = isEdit ? "PUT" : "POST";
    const res = await fetch("/api/balita", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      setNotif(
        isEdit
          ? "Data pasien berhasil diperbarui."
          : "Pasien baru berhasil ditambahkan ke database Turso."
      );
      setShowModal(false);
      fetchData();
    } else {
      alert(data.error || "Gagal menyimpan data");
    }
  }

  async function handleDelete(id: string, nama: string) {
    if (!confirm(`Hapus data pasien "${nama}" dari database?`)) return;
    const res = await fetch(`/api/balita?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotif(`Data "${nama}" telah dihapus.`);
      fetchData();
    }
  }

  function openRekomendasi(b: BalitaRow) {
    setSelectedRekom(b);
    setAiResponse("");
  }

  async function generateRekomendasiAi(b: BalitaRow) {
    setLoadingAi(true);
    const rek = getRekomendasiOtomatis(b);
    const personalKey = localStorage.getItem("sigizi_personal_gemini_key");

    const prompt = `Buat rencana asuhan gizi & edukasi praktis untuk ibu balita berdasarkan data berikut:
- Nama Balita: ${b.nama_balita} (${b.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"})
- Umur: ${b.last_umur || "-"} bulan | BB: ${b.last_bb || "-"} kg | TB: ${b.last_tb || "-"} cm | LILA: ${b.last_lila || "-"} cm
- Status BB/U: ${b.last_bb_u || "Belum diukur"}
- Status TB/U: ${b.last_tb_u || "Belum diukur"}
- Status BB/TB: ${b.last_bb_tb || "Belum diukur"}
- Rata-rata Konsumsi PMT: ${b.avg_pmt ?? "-"}%

Berikan: 1) Evaluasi singkat, 2) Jadwal makan & resep PMT lokal 1 hari, 3) Pesan motivasi singkat untuk ibu.`;

    try {
      if (personalKey) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${personalKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          setAiResponse(text);
          setLoadingAi(false);
          return;
        }
      }
    } catch {
      // Fallback ke rekomendasi klinis terstruktur
    }

    await new Promise((r) => setTimeout(r, 300));
    setAiResponse(
      `Rencana Asuhan Gizi Personal (${b.nama_balita}):\n• Prioritas: ${rek.label}\n• Tatalaksana: ${rek.tindakan}\n• Rekomendasi Menu PMT Lokal: ${rek.menuPmt}\n• Target Kenaikan BB: Minimal 200-300 gram/minggu pada masa pemulihan PMT.`
    );
    setLoadingAi(false);
  }

  function handleKirimWaOrtu(b: BalitaRow) {
    let hp = String(b.no_wa_ibu || "").replace(/[^0-9]/g, "");
    if (hp.startsWith("0")) hp = "62" + hp.slice(1);

    const rek = getRekomendasiOtomatis(b);
    const statusInfo = b.last_bb_tb
      ? `• Tanggal Ukur: ${b.last_ukur} (Umur ${b.last_umur} bln)\n• BB: ${b.last_bb} kg | TB: ${b.last_tb} cm | LILA: ${b.last_lila || "-"} cm\n• Status BB/U: ${b.last_bb_u}\n• Status TB/U: ${b.last_tb_u}\n• Status Gizi (BB/TB): *${b.last_bb_tb}*\n• Rekomendasi: *${rek.label}*\n• Saran Menu: ${rek.menuPmt}`
      : `• Belum ada riwayat penimbangan terbaru. Mohon hadir pada jadwal Posyandu berikutnya.`;

    const pesan = `Halo Ibu *${b.nama_ibu}*,\nBerikut laporan hasil pemantauan status gizi & rekomendasi untuk ananda *${b.nama_balita}* (${b.posyandu} - ${b.desa_kelurahan}):\n\n${statusInfo}\n\nCek grafik pertumbuhan & jadwal anak melalui portal *SI-GIZI CERDAS* dengan NIK: *${b.nik_balita}*.\nTerima kasih.`;

    window.open(
      `https://wa.me/${hp}?text=${encodeURIComponent(pesan)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Data Pasien, Status Antropometri &amp; Rekomendasi Gizi
          </h2>
          <p className="text-sm text-slate-500">
            Menampilkan seluruh kolom identitas, hasil skrining WHO, konsumsi PMT, serta filter rekomendasi tindak lanjut otomatis.
          </p>
        </div>
        <button
          type="button"
          onClick={openTambah}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-lg shadow-sm shrink-0"
        >
          + Tambah Pasien / Balita Manual
        </button>
      </div>

      {notif && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-sm">
          {notif}
        </div>
      )}

      {/* Kartu Filter Cepat Berdasarkan Rekomendasi Data Pasien */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5">
        {[
          { key: "SEMUA", label: "Semua Pasien", count: summaryKategori.SEMUA, color: "border-slate-300 bg-white text-slate-800" },
          { key: "PRIORITAS_UTAMA", label: "Prioritas Rujuk + PMT", count: summaryKategori.PRIORITAS_UTAMA, color: "border-red-300 bg-red-50 text-red-800" },
          { key: "PMT_LOKAL", label: "Perlu PMT Lokal", count: summaryKategori.PMT_LOKAL, color: "border-amber-300 bg-amber-50 text-amber-800" },
          { key: "CEGAH_STUNTING", label: "Intervensi Stunting", count: summaryKategori.CEGAH_STUNTING, color: "border-orange-300 bg-orange-50 text-orange-800" },
          { key: "PERTAHANKAN", label: "Gizi Baik / Aman", count: summaryKategori.PERTAHANKAN, color: "border-emerald-300 bg-emerald-50 text-emerald-800" },
          { key: "BELUM_SKRINING", label: "Belum Diskrining", count: summaryKategori.BELUM_SKRINING, color: "border-blue-300 bg-blue-50 text-blue-800" },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilterRekomendasi(item.key)}
            className={`p-3 rounded-xl border text-left transition ${item.color} ${
              filterRekomendasi === item.key ? "ring-2 ring-emerald-600 shadow-sm" : "opacity-85 hover:opacity-100"
            }`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wide">{item.label}</p>
            <p className="text-xl font-extrabold mt-1">{item.count}</p>
          </button>
        ))}
      </div>

      {/* Bar Pencarian & Dropdown Filter Lengkap */}
      <div className="bg-white p-4 rounded-xl border shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          type="text"
          placeholder="Cari Nama Balita, NIK, Ibu, Alamat..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3.5 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <select
          value={filterKelurahan}
          onChange={(e) => setFilterKelurahan(e.target.value)}
          className="px-3.5 py-2 border rounded-lg text-sm bg-white"
        >
          {kelurahanOptions.map((kel) => (
            <option key={kel} value={kel}>
              {kel === "SEMUA" ? "Semua Desa / Kelurahan" : kel}
            </option>
          ))}
        </select>
        <select
          value={filterPosyandu}
          onChange={(e) => setFilterPosyandu(e.target.value)}
          className="px-3.5 py-2 border rounded-lg text-sm bg-white"
        >
          {posyanduOptions.map((pos) => (
            <option key={pos} value={pos}>
              {pos === "SEMUA" ? "Semua Posyandu" : pos}
            </option>
          ))}
        </select>
        <select
          value={filterRekomendasi}
          onChange={(e) => setFilterRekomendasi(e.target.value)}
          className="px-3.5 py-2 border rounded-lg text-sm bg-white font-medium text-emerald-800"
        >
          <option value="SEMUA">Filter Rekomendasi: Semua</option>
          <option value="PRIORITAS_UTAMA">Prioritas Intensif + Rujuk</option>
          <option value="PMT_LOKAL">Pemberian PMT Lokal</option>
          <option value="CEGAH_STUNTING">Intervensi Protein Hewani (Stunting)</option>
          <option value="EDUKASI_DIET">Konseling Diet (Gizi Lebih/Obesitas)</option>
          <option value="PERTAHANKAN">Gizi Baik (Pertahankan)</option>
          <option value="BELUM_SKRINING">Jadwalkan Skrining Awal</option>
        </select>
      </div>

      {/* Tabel Lengkap Semua Kolom Data Pasien */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="p-3 bg-slate-50 border-b flex justify-between items-center text-xs text-slate-600">
          <span>
            Menampilkan <b>{filteredList.length}</b> dari <b>{list.length}</b> total balita
          </span>
          <span>Geser tabel ke kanan untuk melihat seluruh kolom WHO &amp; Rekomendasi →</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left whitespace-nowrap">
            <thead className="bg-slate-100 text-slate-700 uppercase border-b">
              <tr>
                <th className="p-3">No</th>
                <th className="p-3">NIK Balita</th>
                <th className="p-3">Nama Balita</th>
                <th className="p-3">JK</th>
                <th className="p-3">Tgl Lahir / Umur</th>
                <th className="p-3">Nama Ibu &amp; NIK Ibu</th>
                <th className="p-3">No. WA Ibu</th>
                <th className="p-3">Alamat</th>
                <th className="p-3">Kelurahan</th>
                <th className="p-3">Posyandu</th>
                <th className="p-3">Tgl Ukur</th>
                <th className="p-3">BB / TB / LILA</th>
                <th className="p-3">Status BB/U</th>
                <th className="p-3">Status TB/U</th>
                <th className="p-3">Status BB/TB</th>
                <th className="p-3">Status IMT/U</th>
                <th className="p-3">Vit A &amp; PMT</th>
                <th className="p-3">Rekomendasi Tindak Lanjut</th>
                <th className="p-3 text-right sticky right-0 bg-slate-100">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={19} className="p-6 text-center text-slate-500 text-sm">
                    Tidak ada data pasien yang sesuai dengan pencarian atau filter.
                  </td>
                </tr>
              ) : (
                filteredList.map((b, idx) => {
                  const rek = getRekomendasiOtomatis(b);
                  return (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="p-3 text-slate-500">{idx + 1}</td>
                      <td className="p-3 font-mono">{b.nik_balita}</td>
                      <td className="p-3 font-bold text-slate-800">{b.nama_balita}</td>
                      <td className="p-3">{b.jenis_kelamin}</td>
                      <td className="p-3">
                        {b.tanggal_lahir}
                        {b.last_umur !== undefined && b.last_umur !== null && (
                          <span className="ml-1 text-emerald-700 font-semibold">({b.last_umur} bln)</span>
                        )}
                      </td>
                      <td className="p-3">
                        <p className="font-medium text-slate-800">{b.nama_ibu}</p>
                        <p className="text-[11px] font-mono text-slate-400">{b.nik_ibu}</p>
                      </td>
                      <td className="p-3 font-mono">{b.no_wa_ibu}</td>
                      <td className="p-3 max-w-[180px] truncate" title={b.alamat}>
                        {b.alamat || "-"}
                      </td>
                      <td className="p-3">{b.desa_kelurahan}</td>
                      <td className="p-3 text-emerald-700 font-medium">{b.posyandu}</td>
                      <td className="p-3">{b.last_ukur || "-"}</td>
                      <td className="p-3 font-medium">
                        {b.last_bb
                          ? `${b.last_bb} kg / ${b.last_tb} cm / ${b.last_lila || "-"} cm`
                          : "-"}
                      </td>
                      <td className="p-3">
                        {b.last_bb_u ? `${b.last_bb_u} (Z:${b.z_bb_u})` : "-"}
                      </td>
                      <td className="p-3">
                        {b.last_tb_u ? `${b.last_tb_u} (Z:${b.z_tb_u})` : "-"}
                      </td>
                      <td className="p-3 font-semibold text-slate-800">
                        {b.last_bb_tb ? `${b.last_bb_tb} (Z:${b.z_bb_tb})` : "-"}
                      </td>
                      <td className="p-3">
                        {b.last_imt_u ? `${b.last_imt_u} (Z:${b.z_imt_u})` : "-"}
                      </td>
                      <td className="p-3">
                        <span>Vit A: {b.dapat_vit_a === 1 ? "Ya" : "-"}</span>
                        <span className="ml-2 text-blue-700 font-semibold">
                          PMT: {b.avg_pmt !== null && b.avg_pmt !== undefined ? `${b.avg_pmt}%` : "-"}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-md border font-semibold ${rek.badge}`}>
                          {rek.label}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1 sticky right-0 bg-white border-l">
                        <button
                          type="button"
                          onClick={() => openRekomendasi(b)}
                          className="px-2 py-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded"
                        >
                          Rekomendasi
                        </button>
                        <button
                          type="button"
                          onClick={() => handleKirimWaOrtu(b)}
                          className="px-2 py-1 bg-green-600 hover:bg-green-700 text-white font-semibold rounded"
                        >
                          WA Ortu
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(b)}
                          className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(b.id, b.nama_balita)}
                          className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white font-semibold rounded"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Rekomendasi Gizi & AI dari Data Pasien */}
      {selectedRekom && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Rekomendasi Gizi &amp; Tindak Lanjut: {selectedRekom.nama_balita}
                </h3>
                <p className="text-xs text-slate-500">
                  NIK: {selectedRekom.nik_balita} • {selectedRekom.posyandu} ({selectedRekom.desa_kelurahan})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRekom(null)}
                className="text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕
              </button>
            </div>

            {(() => {
              const rek = getRekomendasiOtomatis(selectedRekom);
              return (
                <div className="space-y-3 text-sm">
                  <div className={`p-3.5 rounded-xl border ${rek.badge}`}>
                    <p className="font-bold">{rek.label}</p>
                    <p className="text-xs mt-1">{rek.tindakan}</p>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border space-y-1 text-xs">
                    <p><b>Data Terakhir:</b> BB {selectedRekom.last_bb || "-"} kg | TB {selectedRekom.last_tb || "-"} cm | LILA {selectedRekom.last_lila || "-"} cm</p>
                    <p><b>Status WHO:</b> BB/U ({selectedRekom.last_bb_u || "-"}), TB/U ({selectedRekom.last_tb_u || "-"}), BB/TB ({selectedRekom.last_bb_tb || "-"})</p>
                    <p><b>Saran Menu PMT Lokal:</b> {rek.menuPmt}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => generateRekomendasiAi(selectedRekom)}
                    disabled={loadingAi}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs"
                  >
                    {loadingAi
                      ? "Menyusun Analisis Gizi..."
                      : "Buat Rencana Asuhan & Resep PMT Detail (AI Assistant)"}
                  </button>

                  {aiResponse && (
                    <div className="p-3.5 bg-teal-50 border border-teal-200 rounded-xl text-xs whitespace-pre-wrap text-teal-900">
                      {aiResponse}
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2 border-t">
                    <button
                      type="button"
                      onClick={() => handleKirimWaOrtu(selectedRekom)}
                      className="px-4 py-2 bg-green-600 text-white text-xs font-semibold rounded-lg"
                    >
                      Kirim Rekomendasi ke WA Ibu
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedRekom(null)}
                      className="px-4 py-2 border rounded-lg text-xs text-slate-600"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Modal Form Tambah / Edit Pasien */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-800">
              {isEdit ? "Edit Data Pasien / Balita" : "Tambah Pasien / Balita Baru"}
            </h3>
            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="text-xs font-semibold text-slate-600">NIK Balita (16 Digit)</label>
                <input
                  required
                  value={form.nik_balita}
                  onChange={(e) => setForm({ ...form, nik_balita: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Nama Lengkap Balita</label>
                <input
                  required
                  value={form.nama_balita}
                  onChange={(e) => setForm({ ...form, nama_balita: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Jenis Kelamin</label>
                <select
                  value={form.jenis_kelamin}
                  onChange={(e) => setForm({ ...form, jenis_kelamin: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                >
                  <option value="L">Laki-laki (L)</option>
                  <option value="P">Perempuan (P)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Tanggal Lahir</label>
                <input
                  type="date"
                  required
                  value={form.tanggal_lahir}
                  onChange={(e) => setForm({ ...form, tanggal_lahir: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Nama Ibu Kandung</label>
                <input
                  required
                  value={form.nama_ibu}
                  onChange={(e) => setForm({ ...form, nama_ibu: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">NIK Ibu</label>
                <input
                  required
                  value={form.nik_ibu}
                  onChange={(e) => setForm({ ...form, nik_ibu: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">No. WhatsApp Ibu (628...)</label>
                <input
                  required
                  value={form.no_wa_ibu}
                  onChange={(e) => setForm({ ...form, no_wa_ibu: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Desa / Kelurahan</label>
                <input
                  required
                  value={form.desa_kelurahan}
                  onChange={(e) => setForm({ ...form, desa_kelurahan: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Nama Posyandu</label>
                <input
                  required
                  value={form.posyandu}
                  onChange={(e) => setForm({ ...form, posyandu: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Alamat Rumah</label>
                <input
                  value={form.alamat}
                  onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                />
              </div>
              <div className="md:col-span-2 flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-lg text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white font-semibold rounded-lg"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
