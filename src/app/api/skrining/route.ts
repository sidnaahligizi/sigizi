import { NextResponse } from "next/server";
import { db } from "@/lib/turso";
import { hitungStatusGiziWHO } from "@/lib/who-calculator";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      balita_id,
      umur_bulan,
      jenis_kelamin,
      berat_badan,
      tinggi_badan,
      lila,
      dapat_vit_a,
    } = body;

    const hasil = hitungStatusGiziWHO(
      Number(umur_bulan),
      jenis_kelamin,
      Number(berat_badan),
      Number(tinggi_badan)
    );

    const id = crypto.randomUUID();
    const today = new Date().toISOString().split("T")[0];

    await db.execute({
      sql: `INSERT INTO skrining_gizi 
      (id, balita_id, tanggal_ukur, umur_bulan, berat_badan, tinggi_badan, lila, 
       z_bb_u, status_bb_u, z_tb_u, status_tb_u, z_bb_tb, status_bb_tb, z_imt_u, status_imt_u, dapat_vit_a)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        balita_id,
        today,
        umur_bulan,
        berat_badan,
        tinggi_badan,
        lila || null,
        hasil.z_bb_u,
        hasil.status_bb_u,
        hasil.z_tb_u,
        hasil.status_tb_u,
        hasil.z_bb_tb,
        hasil.status_bb_tb,
        hasil.z_imt_u,
        hasil.status_imt_u,
        dapat_vit_a ? 1 : 0,
      ],
    });

    return NextResponse.json({ success: true, hasil });
  } catch (error) {
    return NextResponse.json({ error: "Gagal menyimpan skrining" }, { status: 500 });
  }
}
