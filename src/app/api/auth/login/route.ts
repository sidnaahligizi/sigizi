import { NextResponse } from "next/server";
import { db } from "@/lib/turso";
import { createToken } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { tipeLogin, identifier, password } = await req.json();
    const cleanId = String(identifier || "").trim();

    if (!cleanId) {
      return NextResponse.json({ error: "Identitas login wajib diisi." }, { status: 400 });
    }

    // 1. Login Portal Orang Tua menggunakan NIK Balita atau NIK Ibu dari Turso
    if (tipeLogin === "ORANG_TUA") {
      const res = await db.execute({
        sql: "SELECT * FROM balita WHERE nik_balita = ? OR nik_ibu = ? LIMIT 1",
        args: [cleanId, cleanId],
      });

      if (res.rows.length === 0) {
        return NextResponse.json(
          { error: "NIK Balita atau NIK Ibu tidak ditemukan di database Turso." },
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

    // 2. Login Petugas / Nakes / Admin langsung dari Tabel `users` di Turso
    const resUser = await db.execute({
      sql: "SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR nip_nik = ? LIMIT 1",
      args: [cleanId, cleanId],
    });

    if (resUser.rows.length === 0) {
      return NextResponse.json(
        { error: `Akun '${cleanId}' belum terdaftar di tabel users Turso.` },
        { status: 401 }
      );
    }

    const user = resUser.rows[0];
    const storedHash = String(user.password_hash || "");

    let isPasswordValid = false;
    if (storedHash.startsWith("$2a$") || storedHash.startsWith("$2b$")) {
      isPasswordValid = await bcrypt.compare(password, storedHash);
    } else {
      isPasswordValid = password === storedHash;
    }

    if (!isPasswordValid) {
      return NextResponse.json({ error: "Password yang Anda masukkan salah." }, { status: 401 });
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
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `Gagal terhubung ke Database Turso: ${message}` },
      { status: 500 }
    );
  }
}
