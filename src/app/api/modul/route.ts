import { NextResponse } from "next/server";
import { db } from "@/lib/turso";
import crypto from "crypto";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const tipe = searchParams.get("tipe");

  if (tipe === "bumil") {
    const res = await db.execute("SELECT * FROM monitoring_bumil ORDER BY tanggal_periksa DESC");
    return NextResponse.json({ rows: res.rows });
  }
  if (tipe === "remaja") {
    const res = await db.execute("SELECT * FROM monitoring_remaja ORDER BY tanggal_periksa DESC");
    return NextResponse.json({ rows: res.rows });
  }
  if (tipe === "ncp") {
    const res = await db.execute("SELECT * FROM rekam_medis_gizi ORDER BY created_at DESC");
    return NextResponse.json({ rows: res.rows });
  }
  if (tipe === "antrian") {
    const res = await db.execute("SELECT * FROM antrian_gizi ORDER BY created_at DESC");
    return NextResponse.json({ rows: res.rows });
  }
  if (tipe === "edukasi") {
    const res = await db.execute("SELECT * FROM edukasi_materi ORDER BY created_at DESC");
    return NextResponse.json({ rows: res.rows });
  }
  return NextResponse.json({ rows: [] });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const id = crypto.randomUUID();
    const today = new Date().toISOString().split("T")[0];

    if (body.tipe === "bumil") {
      const lila = Number(body.lila);
      const hb = Number(body.kadar_hb);
      const status_kek = lila < 23.5 ? "KEK" : "Normal";
      const status_anemia = hb < 11 ? "Anemia" : "Normal";
      await db.execute({
        sql: `INSERT INTO monitoring_bumil (id, nik_bumil, nama_bumil, usia_kehamilan_minggu, berat_badan, lila, kadar_hb, status_kek, status_anemia, jumlah_tablet_fe, desa_kelurahan, tanggal_periksa)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [id, body.nik_bumil, body.nama_bumil, body.usia_kehamilan_minggu, body.berat_badan, lila, hb, status_kek, status_anemia, body.jumlah_tablet_fe || 30, body.desa_kelurahan, today],
      });
      return NextResponse.json({ success: true });
    }

    if (body.tipe === "remaja") {
      const bb = Number(body.berat_badan);
      const tb = Number(body.tinggi_badan);
      const imt = Number((bb / Math.pow(tb / 100, 2)).toFixed(1));
      await db.execute({
        sql: `INSERT INTO monitoring_remaja (id, nik_remaja, nama_remaja, sekolah, berat_badan, tinggi_badan, imt, kadar_hb, konsumsi_ttd_mingguan, aktivitas_fisik, tanggal_periksa)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [id, body.nik_remaja, body.nama_remaja, body.sekolah, bb, tb, imt, body.kadar_hb || 12, body.konsumsi_ttd_mingguan ? 1 : 0, body.aktivitas_fisik || "Sedang", today],
      });
      return NextResponse.json({ success: true });
    }

    if (body.tipe === "ncp") {
      await db.execute({
        sql: `INSERT INTO rekam_medis_gizi (id, pasien_id, kategori_pasien, asesmen, diagnosis_gizi, intervensi_gizi, konseling, rencana_follow_up)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [id, body.pasien_id, body.kategori_pasien, body.asesmen, body.diagnosis_gizi, body.intervensi_gizi, body.konseling, body.rencana_follow_up || today],
      });
      return NextResponse.json({ success: true });
    }

    if (body.tipe === "antrian") {
      const nomor = "GZ-" + Math.floor(100 + Math.random() * 900);
      await db.execute({
        sql: `INSERT INTO antrian_gizi (id, nomor_antrian, nik_pasien, nama_pasien, tanggal_kunjungan, status)
              VALUES (?, ?, ?, ?, ?, 'MENUNGGU')`,
        args: [id, nomor, body.nik_pasien, body.nama_pasien, today],
      });
      return NextResponse.json({ success: true, nomor });
    }

    if (body.tipe === "edukasi") {
      await db.execute({
        sql: `INSERT INTO edukasi_materi (id, judul, kategori, tipe_media, file_url, deskripsi)
              VALUES (?, ?, ?, ?, ?, ?)`,
        args: [id, body.judul, body.kategori, body.tipe_media, body.file_url, body.deskripsi],
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Tipe tidak dikenal" }, { status: 400 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
