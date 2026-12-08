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
  last_bb_u?: string;
  last_tb_u?: string;
  last_bb_tb?: string;
  last_bb?: number;
  last_tb?: number;
  last_ukur?: string;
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

export default function DataPasienPage() {
  const [list, setList] = useState<BalitaRow[]>([]);
  const [search, setSearch] = useState("");
  const [filterKelurahan, setFilterKelurahan] = useState("SEMUA");
  const [filterPosyandu, setFilterPosyandu] = useState("SEMUA");

  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [notif, setNotif] = useState("");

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

  const filteredList = useMemo(() => {
    return list.filter((b) => {
      const matchSearch =
        b.nama_balita.toLowerCase().includes(search.toLowerCase()) ||
        b.nik_balita.includes(search) ||
        b.nama_ibu.toLowerCase().includes(search.toLowerCase());
      const matchKel =
        filterKelurahan === "SEMUA" || b.desa_kelurahan === filterKelurahan;
      const matchPos =
        filterPosyandu === "SEMUA" || b.posyandu === filterPosyandu;
      return matchSearch && matchKel && matchPos;
    });
  }, [list, search, filterKelurahan, filterPosyandu]);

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
      setNotif(isEdit ? "Data pasien berhasil diperbarui." : "Pasien baru berhasil ditambahkan ke Turso.");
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

  function handleKirimWaOrtu(b: BalitaRow) {
    let hp = String(b.no_wa_ibu || "").replace(/[^0-9]/g, "");
    if (hp.startsWith("0")) hp = "62" + hp.slice(1);

    const statusInfo = b.last_bb_tb
      ? `• Tanggal Ukur: ${b.last_ukur}\n• Berat Badan: ${b.last_bb} kg | Tinggi Badan: ${b.last_tb} cm\n• Status BB/U: ${b.last_bb_u}\n• Status TB/U: ${b.last_tb_u}\n• Status Gizi (BB/TB): *${b.last_bb_tb}*`
      : `• Belum ada riwayat penimbangan terbaru. Mohon hadir pada jadwal Posyandu berikutnya.`;

    const pesan = `Halo Ibu *${b.nama_ibu}*,\nBerikut laporan hasil pemantauan status gizi ananda *${b.nama_balita}* (${b.posyandu} - ${b.desa_kelurahan}):\n\n${statusInfo}\n\nIbu dapat memantau grafik KMS & jadwal PMT kapan saja melalui portal *SI-GIZI CERDAS* menggunakan NIK anak: *${b.nik_balita}*.\nTerima kasih.`;

    window.open(
      `https://wa.me/${hp}?text=${encodeURIComponent(pesan)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Data Pasien &amp; Balita Terintegrasi
          </h2>
          <p className="text-sm text-slate-500">
            Kelola data balita, filter wilayah, dan kirim hasil status gizi langsung ke WhatsApp orang tua.
          </p>
        </div>
        <button
          type="button"
          onClick={openTambah}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-lg shadow-sm"
        >
          + Tambah Pasien / Balita Manual
        </button>
      </div>

      {notif && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-sm">
          {notif}
        </div>
      )}

      {/* Bar Pencarian & Filter Kelurahan / Posyandu */}
      <div className="bg-white p-4 rounded-xl border shadow-sm grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          type="text"
          placeholder="Cari nama balita, NIK, atau nama ibu..."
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
      </div>

      {/* Tabel Data Pasien */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
              <tr>
                <th className="p-3">Balita &amp; NIK</th>
                <th className="p-3">Ibu &amp; No. WA</th>
                <th className="p-3">Kelurahan / Posyandu</th>
                <th className="p-3">Status Gizi Terakhir</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    Tidak ada data pasien yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredList.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="p-3">
                      <p className="font-bold text-slate-800">{b.nama_balita} ({b.jenis_kelamin})</p>
                      <p className="text-xs font-mono text-slate-500">NIK: {b.nik_balita}</p>
                      <p className="text-xs text-slate-400">Lahir: {b.tanggal_lahir}</p>
                    </td>
                    <td className="p-3">
                      <p className="font-medium text-slate-700">{b.nama_ibu}</p>
                      <p className="text-xs text-slate-500">WA: {b.no_wa_ibu}</p>
                    </td>
                    <td className="p-3">
                      <p className="font-medium text-slate-700">{b.desa_kelurahan}</p>
                      <p className="text-xs text-emerald-700">{b.posyandu}</p>
                    </td>
                    <td className="p-3">
                      {b.last_bb_tb ? (
                        <div className="space-y-1">
                          <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded bg-emerald-100 text-emerald-800">
                            {b.last_bb_tb}
                          </span>
                          <p className="text-[11px] text-slate-500">
                            TB/U: {b.last_tb_u} ({b.last_bb}kg / {b.last_tb}cm)
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Belum diskrining</span>
                      )}
                    </td>
                    <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleKirimWaOrtu(b)}
                        className="px-2.5 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded"
                      >
                        Kirim Status WA
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(b)}
                        className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(b.id, b.nama_balita)}
                        className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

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
