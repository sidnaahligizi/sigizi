import { NextResponse } from "next/server";
import { db } from "@/lib/turso";
import crypto from "crypto";

export async function GET() {
  try {
    const res = await db.execute(`
      SELECT 
        b.*,
        s.tanggal_ukur as last_ukur,
        s.umur_bulan as last_umur,
        s.berat_badan as last_bb,
        s.tinggi_badan as last_tb,
        s.lila as last_lila,
        s.z_bb_u,
        s.status_bb_u as last_bb_u,
        s.z_tb_u,
        s.status_tb_u as last_tb_u,
        s.z_bb_tb,
        s.status_bb_tb as last_bb_tb,
        s.z_imt_u,
        s.status_imt_u as last_imt_u,
        s.dapat_vit_a,
        s.asi_eksklusif,
        (SELECT ROUND(AVG(tingkat_konsumsi), 0) FROM monitoring_pmt p WHERE p.balita_id = b.id) as avg_pmt,
        (SELECT COUNT(*) FROM skrining_gizi s2 WHERE s2.balita_id = b.id) as total_kunjungan
      FROM balita b
      LEFT JOIN skrining_gizi s ON s.id = (
        SELECT id FROM skrining_gizi 
        WHERE balita_id = b.id 
        ORDER BY tanggal_ukur DESC, created_at DESC 
        LIMIT 1
      )
      ORDER BY b.created_at DESC
    `);
    return NextResponse.json({ rows: res.rows });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const id = crypto.randomUUID();
    await db.execute({
      sql: `INSERT INTO balita 
      (id, nik_balita, nama_balita, jenis_kelamin, tanggal_lahir, nama_ibu, nik_ibu, no_wa_ibu, alamat, desa_kelurahan, posyandu)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        String(body.nik_balita).trim(),
        String(body.nama_balita).trim(),
        body.jenis_kelamin === "P" ? "P" : "L",
        body.tanggal_lahir,
        body.nama_ibu,
        body.nik_ibu,
        body.no_wa_ibu,
        body.alamat || "-",
        body.desa_kelurahan,
        body.posyandu,
      ],
    });
    return NextResponse.json({ success: true, id });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: `Gagal menambah balita: ${msg}` }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    await db.execute({
      sql: `UPDATE balita SET 
        nik_balita = ?, nama_balita = ?, jenis_kelamin = ?, tanggal_lahir = ?,
        nama_ibu = ?, nik_ibu = ?, no_wa_ibu = ?, alamat = ?, desa_kelurahan = ?, posyandu = ?
      WHERE id = ?`,
      args: [
        String(body.nik_balita).trim(),
        String(body.nama_balita).trim(),
        body.jenis_kelamin === "P" ? "P" : "L",
        body.tanggal_lahir,
        body.nama_ibu,
        body.nik_ibu,
        body.no_wa_ibu,
        body.alamat || "-",
        body.desa_kelurahan,
        body.posyandu,
        body.id,
      ],
    });
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: `Gagal memperbarui data: ${msg}` }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 });

    await db.execute({ sql: "DELETE FROM balita WHERE id = ?", args: [id] });
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: `Gagal menghapus data: ${msg}` }, { status: 500 });
  }
}
