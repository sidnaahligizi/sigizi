import { NextResponse } from "next/server";
import { db } from "@/lib/turso";
import { createToken } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { tipeLogin, identifier, password } = await req.json();

    // 1. Login Khusus Orang Tua menggunakan NIK Balita / NIK Ibu
    if (tipeLogin === "ORANG_TUA") {
      const res = await db.execute({
        sql: "SELECT * FROM balita WHERE nik_balita = ? OR nik_ibu = ? LIMIT 1",
        args: [identifier, identifier],
      });

      if (res.rows.length === 0) {
        return NextResponse.json(
          { error: "NIK Balita atau NIK Ibu tidak terdaftar di Posyandu." },
          { status: 404 }
        );
      }

      const balita = res.rows[0];
      const token = await createToken({
        id: String(balita.id),
        nama: String(balita.nama_ibu),
        role: "ORANG_TUA",
        nik: String(balita.nik_balita),
      });

      const response = NextResponse.json({
        success: true,
        redirect: "/orang-tua",
      });
      response.cookies.set("sigizi_token", token, { httpOnly: true, path: "/" });
      return response;
    }

    // 2. Login Tenaga Kesehatan / Kader / Kepala Puskesmas / Dinkes
    const resUser = await db.execute({
      sql: "SELECT * FROM users WHERE email = ? OR nip_nik = ? LIMIT 1",
      args: [identifier, identifier],
    });

    if (resUser.rows.length === 0) {
      return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 401 });
    }

    const user = resUser.rows[0];
    const valid = await bcrypt.compare(password, String(user.password_hash));
    if (!valid) {
      return NextResponse.json({ error: "Password salah" }, { status: 401 });
    }

    const token = await createToken({
      id: String(user.id),
      nama: String(user.nama_lengkap),
      role: String(user.role),
    });

    const response = NextResponse.json({
      success: true,
      redirect: "/dashboard",
    });
    response.cookies.set("sigizi_token", token, { httpOnly: true, path: "/" });
    return response;
  } catch (err) {
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
