import { NextResponse } from "next/server";
import { db } from "@/lib/turso";
import { uploadToR2 } from "@/lib/r2";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const balita_id = String(formData.get("balita_id"));
    const menu_pmt = String(formData.get("menu_pmt"));
    const skala_comstock = Number(formData.get("skala_comstock")); // 0, 25, 50, 75, 100
    const berat_badan_mingguan = Number(formData.get("berat_badan_mingguan"));
    const kirim_wa = formData.get("kirim_wa") === "true";
    const file = formData.get("foto") as File | null;

    let foto_url = "";
    if (file && file.size > 0) {
      foto_url = await uploadToR2(file, "pmt-lokal");
    }

    const tingkat_konsumsi = 100 - skala_comstock;
    const id = crypto.randomUUID();
    const today = new Date().toISOString().split("T")[0];

    await db.execute({
      sql: `INSERT INTO monitoring_pmt 
      (id, balita_id, tanggal, menu_pmt, foto_url, skala_comstock, tingkat_konsumsi, berat_badan_mingguan, wa_terkirim)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        balita_id,
        today,
        menu_pmt,
        foto_url,
        skala_comstock,
        tingkat_konsumsi,
        berat_badan_mingguan || null,
        kirim_wa ? 1 : 0,
      ],
    });

    // Trigger WhatsApp Reminder Otomatis ke Ibu
    if (kirim_wa && process.env.WA_API_TOKEN) {
      const balitaRes = await db.execute({
        sql: "SELECT nama_balita, no_wa_ibu FROM balita WHERE id = ?",
        args: [balita_id],
      });
      if (balitaRes.rows.length > 0) {
        const b = balitaRes.rows[0];
        const pesanWA = `Halo Ibu dari *${b.nama_balita}*,\nHari ini anak Anda mendapat menu PMT Lokal:\n*${menu_pmt}*\n\nJangan lupa kirim foto konsumsi hari ini ya Bu. Terima kasih - *SI-GIZI CERDAS*`;
        // Contoh integrasi Fonnte WA Gateway
        await fetch("https://api.fonnte.com/send", {
          method: "POST",
          headers: { Authorization: process.env.WA_API_TOKEN },
          body: new URLSearchParams({
            target: String(b.no_wa_ibu),
            message: pesanWA,
          }),
        });
      }
    }

    return NextResponse.json({
      success: true,
      tingkat_konsumsi,
      foto_url,
    });
  } catch (error) {
    return NextResponse.json({ error: "Gagal menyimpan data PMT" }, { status: 500 });
  }
}
