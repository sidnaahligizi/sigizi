"use client";
import { useState, useEffect } from "react";
import * as XLSX from "xlsx";

export default function AdminDataExcelPage() {
  const [balitaList, setBalitaList] = useState<Record<string, unknown>[]>([]);
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadBalita() {
    const res = await fetch("/api/admin/excel?jenis=balita");
    if (res.ok) {
      const data = await res.json();
      setBalitaList(data.rows || []);
    }
  }

  useEffect(() => {
    loadBalita();
  }, []);

  // 1. Unduh Template Excel Balita
  function handleDownloadTemplate() {
    const templateRows = [
      {
        nik_balita: "3525015005240001",
        nama_balita: "Contoh Nama Balita",
        jenis_kelamin: "P",
        tanggal_lahir: "2024-05-10",
        nama_ibu: "Nama Ibu Kandung",
        nik_ibu: "3525014502960002",
        no_wa_ibu: "6281234567890",
        alamat: "Jl. Nelayan No. 10",
        desa_kelurahan: "Kelurahan Lumpur",
        posyandu: "Posyandu Melati 1",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(templateRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template_Balita");
    XLSX.writeFile(wb, "Template_Import_Balita_SIGIZI.xlsx");
  }

  // 2. Upload Template Excel ke Database Turso
  async function handleUploadExcel(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setStatusMsg("Membaca file Excel dan mengirim ke database Turso...");

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

      const res = await fetch("/api/admin/excel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataBalita: rows }),
      });
      const result = await res.json();

      if (res.ok) {
        setStatusMsg(
          `Berhasil mengimpor ${result.total} data balita ke database Turso.`
        );
        loadBalita();
      } else {
        setStatusMsg(`Gagal: ${result.error}`);
      }
    } catch {
      setStatusMsg("Terjadi kesalahan saat membaca file Excel.");
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  }

  // 3. Unduh Semua Data Master Balita
  async function handleExportBalita() {
    setStatusMsg("Menyiapkan file Excel Data Master Balita...");
    const res = await fetch("/api/admin/excel?jenis=balita");
    const data = await res.json();
    const ws = XLSX.utils.json_to_sheet(data.rows || []);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data_Master_Balita");
    XLSX.writeFile(
      wb,
      `Data_Balita_SIGIZI_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
    setStatusMsg("File Data Master Balita berhasil diunduh.");
  }

  // 4. Unduh Rekap Terpadu Semua Siklus Hidup (Balita, Ibu Hamil, dan Remaja)
  async function handleExportRekapSemuaSiklus() {
    setStatusMsg(
      "Menyiapkan file Excel Rekap Terpadu (Balita, Ibu Hamil, dan Remaja)..."
    );
    try {
      const [resBalita, resBumil, resRemaja] = await Promise.all([
        fetch("/api/admin/excel?jenis=rekap").then((r) => r.json()),
        fetch("/api/modul?tipe=bumil").then((r) => r.json()),
        fetch("/api/modul?tipe=remaja").then((r) => r.json()),
      ]);

      const balitaRows = (resBalita.rows || []).map(
        (b: Record<string, unknown>) => ({
          ...b,
          rekomendasi_tindak_lanjut: getRekomendasiBalitaText(b),
        })
      );

      const bumilRows = (resBumil.rows || []).map(
        (m: Record<string, unknown>) => ({
          ...m,
          rekomendasi_tindak_lanjut:
            m.status_kek === "KEK" && m.status_anemia === "Anemia"
              ? "PMT Bumil KEK + TTD Dosis Terapi"
              : m.status_kek === "KEK"
              ? "Wajib PMT Pemulihan Ibu Hamil 90 Hari"
              : m.status_anemia === "Anemia"
              ? "Suplementasi TTD + Konseling Zat Besi"
              : "Normal - Lanjutkan TTD Rutin",
        })
      );

      const remajaRows = (resRemaja.rows || []).map(
        (r: Record<string, unknown>) => ({
          ...r,
          rekomendasi_tindak_lanjut:
            Number(r.kadar_hb) < 12
              ? "Anemia Remaja - Wajib TTD & Cek Hb Ulang"
              : Number(r.imt) < 18.5
              ? "IMT Kurus - Edukasi Gizi Seimbang Tinggi Protein"
              : Number(r.imt) >= 25
              ? "Risiko Obesitas - Diet Sehat & Aktivitas Fisik"
              : "Normal - Lanjutkan TTD 1 Tablet/Minggu",
        })
      );

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(
          balitaRows.length > 0 ? balitaRows : [{ Info: "Belum ada data balita" }]
        ),
        "Rekap_Balita"
      );
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(
          bumilRows.length > 0 ? bumilRows : [{ Info: "Belum ada data ibu hamil" }]
        ),
        "Rekap_Ibu_Hamil"
      );
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(
          remajaRows.length > 0 ? remajaRows : [{ Info: "Belum ada data remaja" }]
        ),
        "Rekap_Remaja"
      );

      XLSX.writeFile(
        wb,
        `Rekap_Terpadu_Semua_Pasien_SIGIZI_${new Date()
          .toISOString()
          .slice(0, 10)}.xlsx`
      );
      setStatusMsg(
        "File Excel Rekap Terpadu (3 Sheet: Balita, Ibu Hamil, Remaja) berhasil diunduh."
      );
    } catch {
      setStatusMsg("Gagal mengunduh rekap terpadu.");
    }
  }

  function getRekomendasiBalitaText(b: Record<string, unknown>): string {
    const tbU = String(b.status_tb_u || "").toLowerCase();
    const bbTb = String(b.status_bb_tb || "");
    const bbU = String(b.status_bb_u || "");

    if (!bbTb && !tbU) return "Jadwalkan Skrining Awal";
    const isStunting = tbU.includes("pendek");
    const isWasting =
      bbTb.includes("Gizi Kurang") || bbTb.includes("Gizi Buruk");
    const isUnderweight = bbU.includes("Kurang");
    const isObesitas = bbTb.includes("Obesitas") || bbTb.includes("Gizi Lebih");

    if (isWasting && isStunting) return "Intervensi Intensif + Rujuk Puskesmas";
    if (isWasting || isUnderweight) return "Pemberian PMT Lokal Pemulihan";
    if (isStunting) return "Intervensi Protein Hewani & Sanitasi";
    if (isObesitas) return "Konseling Pengaturan Pola Makan";
    return "Gizi Baik - Pertahankan & Pantau Rutin";
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Manajemen Data Balita &amp; Rekap Terpadu Excel (Khusus Admin)
        </h2>
        <p className="text-sm text-slate-500">
          Kelola import massal data balita ke database Turso dan unduh laporan
          rekapitulasi status serta rekomendasi untuk Balita, Ibu Hamil, dan Remaja.
        </p>
      </div>

      {statusMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-medium">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-emerald-500 text-left transition"
        >
          <p className="text-xs font-bold text-emerald-600 uppercase">
            Langkah 1
          </p>
          <p className="font-bold text-slate-800 mt-1">Unduh Template Excel</p>
          <p className="text-xs text-slate-500 mt-1">
            Format baku kolom NIK, Nama, Ibu, Kelurahan, dan Posyandu
          </p>
        </button>

        <label className="p-5 bg-emerald-600 text-white rounded-xl shadow-sm hover:bg-emerald-700 cursor-pointer transition block">
          <p className="text-xs font-bold text-emerald-200 uppercase">
            Langkah 2
          </p>
          <p className="font-bold mt-1">
            {loading ? "Mengunggah..." : "Upload Excel Balita"}
          </p>
          <p className="text-xs text-emerald-100 mt-1">
            Pilih file .xlsx untuk simpan otomatis ke Turso
          </p>
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={handleUploadExcel}
            disabled={loading}
            className="hidden"
          />
        </label>

        <button
          type="button"
          onClick={handleExportBalita}
          className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-blue-500 text-left transition"
        >
          <p className="text-xs font-bold text-blue-600 uppercase">
            Export Master
          </p>
          <p className="font-bold text-slate-800 mt-1">
            Unduh Data Balita (.xlsx)
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Seluruh data identitas balita dari database Turso
          </p>
        </button>

        <button
          type="button"
          onClick={handleExportRekapSemuaSiklus}
          className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-amber-500 text-left transition"
        >
          <p className="text-xs font-bold text-amber-600 uppercase">
            Export Rekap Lengkap
          </p>
          <p className="font-bold text-slate-800 mt-1">
            Unduh Rekap Semua Pasien (.xlsx)
          </p>
          <p className="text-xs text-slate-500 mt-1">
            3 Sheet: Rekap Balita, Ibu Hamil &amp; Remaja beserta rekomendasi
          </p>
        </button>
      </div>

      {/* Tabel Preview Data Balita di Turso */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-slate-50 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 text-sm">
            Data Balita Tersimpan di Turso ({balitaList.length} Anak)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
              <tr>
                <th className="p-3">NIK Balita</th>
                <th className="p-3">Nama Balita</th>
                <th className="p-3">L/P</th>
                <th className="p-3">Tgl Lahir</th>
                <th className="p-3">Nama Ibu</th>
                <th className="p-3">No. WA</th>
                <th className="p-3">Desa / Kelurahan</th>
                <th className="p-3">Posyandu</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {balitaList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    Belum ada data balita tersimpan.
                  </td>
                </tr>
              ) : (
                balitaList.map((b, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="p-3 font-mono text-xs">
                      {String(b.nik_balita)}
                    </td>
                    <td className="p-3 font-semibold">
                      {String(b.nama_balita)}
                    </td>
                    <td className="p-3">{String(b.jenis_kelamin)}</td>
                    <td className="p-3">{String(b.tanggal_lahir)}</td>
                    <td className="p-3">{String(b.nama_ibu)}</td>
                    <td className="p-3 font-mono text-xs">
                      {String(b.no_wa_ibu)}
                    </td>
                    <td className="p-3">{String(b.desa_kelurahan)}</td>
                    <td className="p-3">{String(b.posyandu)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
