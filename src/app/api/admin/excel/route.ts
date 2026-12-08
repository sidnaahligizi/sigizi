import { NextResponse } from "next/server";
import { db } from "@/lib/turso";
import { getSession } from "@/lib/auth";
import crypto from "crypto";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak. Khusus Admin." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const jenis = searchParams.get("jenis");

  if (jenis === "rekap") {
    const rekap = await db.execute(`
      SELECT 
        b.nik_balita, b.nama_balita, b.jenis_kelamin, b.tanggal_lahir,
        b.nama_ibu, b.no_wa_ibu, b.desa_kelurahan, b.posyandu,
        s.tanggal_ukur, s.umur_bulan, s.berat_badan, s.tinggi_badan, s.lila,
        s.status_bb_u, s.status_tb_u, s.status_bb_tb, s.status_imt_u,
        (SELECT AVG(tingkat_konsumsi) FROM monitoring_pmt p WHERE p.balita_id = b.id) as rata_konsumsi_pmt
      FROM balita b
      LEFT JOIN skrining_gizi s ON s.balita_id = b.id
      ORDER BY b.desa_kelurahan ASC, b.nama_balita ASC
    `);
    return NextResponse.json({ rows: rekap.rows });
  }

  const balita = await db.execute("SELECT * FROM balita ORDER BY created_at DESC");
  return NextResponse.json({ rows: balita.rows });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses ditolak. Khusus Admin." }, { status: 403 });
  }

  try {
    const { dataBalita } = await req.json();
    if (!Array.isArray(dataBalita) || dataBalita.length === 0) {
      return NextResponse.json({ error: "Data Excel kosong." }, { status: 400 });
    }

    let berhasil = 0;
    for (const row of dataBalita) {
      const nik_balita = String(row.nik_balita || "").trim();
      const nama_balita = String(row.nama_balita || "").trim();
      if (!nik_balita || !nama_balita) continue;

      const id = crypto.randomUUID();
      await db.execute({
        sql: `INSERT INTO balita 
        (id, nik_balita, nama_balita, jenis_kelamin, tanggal_lahir, nama_ibu, nik_ibu, no_wa_ibu, alamat, desa_kelurahan, posyandu)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(nik_balita) DO UPDATE SET
          nama_balita = excluded.nama_balita,
          jenis_kelamin = excluded.jenis_kelamin,
          tanggal_lahir = excluded.tanggal_lahir,
          nama_ibu = excluded.nama_ibu,
          nik_ibu = excluded.nik_ibu,
          no_wa_ibu = excluded.no_wa_ibu,
          alamat = excluded.alamat,
          desa_kelurahan = excluded.desa_kelurahan,
          posyandu = excluded.posyandu`,
        args: [
          id,
          nik_balita,
          nama_balita,
          String(row.jenis_kelamin || "L").toUpperCase() === "P" ? "P" : "L",
          String(row.tanggal_lahir || "2024-01-01"),
          String(row.nama_ibu || "-"),
          String(row.nik_ibu || "-"),
          String(row.no_wa_ibu || "-"),
          String(row.alamat || "-"),
          String(row.desa_kelurahan || "Kelurahan Lumpur"),
          String(row.posyandu || "Posyandu 1"),
        ],
      });
      berhasil++;
    }

    return NextResponse.json({ success: true, total: berhasil });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: `Gagal import ke Turso: ${message}` }, { status: 500 });
  }
}
