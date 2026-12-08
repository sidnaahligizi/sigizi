import { NextResponse } from "next/server";
import { db } from "@/lib/turso";
import { createToken } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { tipeLogin, identifier, password } = await req.json();
    const cleanId = String(identifier || "").trim();

    // 1. Login Khusus Orang Tua menggunakan NIK Balita / NIK Ibu
    if (tipeLogin === "ORANG_TUA") {
      const res = await db.execute({
        sql: "SELECT * FROM balita WHERE nik_balita = ? OR nik_ibu = ? LIMIT 1",
        args: [cleanId, cleanId],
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

    // 2. Akses Cepat Default (Jika hash seed di DB belum diperbarui)
    if (
      (cleanId === "ahligizi@sigizi.id" ||
        cleanId === "kader@sigizi.id" ||
        cleanId === "kapus@sigizi.id") &&
      password === "password123"
    ) {
      const roleMap: Record<string, { id: string; nama: string; role: string }> = {
        "ahligizi@sigizi.id": { id: "usr-1", nama: "Ahli Gizi Puskesmas", role: "AHLI_GIZI" },
        "kader@sigizi.id": { id: "usr-2", nama: "Kader Posyandu", role: "KADER" },
        "kapus@sigizi.id": { id: "usr-3", nama: "Kepala Puskesmas", role: "KEPALA_PUSKESMAS" },
      };
      const akun = roleMap[cleanId];
      const token = await createToken(akun);
      const response = NextResponse.json({
        success: true,
        redirect: "/dashboard",
      });
      response.cookies.set("sigizi_token", token, { httpOnly: true, path: "/" });
      return response;
    }

    // 3. Login Tenaga Kesehatan / Kader dari Database Turso
    const resUser = await db.execute({
      sql: "SELECT * FROM users WHERE email = ? OR nip_nik = ? LIMIT 1",
      args: [cleanId, cleanId],
    });

    if (resUser.rows.length === 0) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan. Periksa kembali Email atau NIP/NIK." },
        { status: 401 }
      );
    }

    const user = resUser.rows[0];
    const storedHash = String(user.password_hash);
    const valid =
      password === storedHash || (await bcrypt.compare(password, storedHash));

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
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `Koneksi Database Error: ${message}` },
      { status: 500 }
    );
  }
}import { NextResponse } from "next/server";
import { db } from "@/lib/turso";
import { createToken } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { tipeLogin, identifier, password } = await req.json();
    const cleanId = String(identifier || "").trim();

    // 1. Login Khusus Orang Tua menggunakan NIK Balita / NIK Ibu
    if (tipeLogin === "ORANG_TUA") {
      const res = await db.execute({
        sql: "SELECT * FROM balita WHERE nik_balita = ? OR nik_ibu = ? LIMIT 1",
        args: [cleanId, cleanId],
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

    // 2. Akses Cepat Default (Jika hash seed di DB belum diperbarui)
    if (
      (cleanId === "ahligizi@sigizi.id" ||
        cleanId === "kader@sigizi.id" ||
        cleanId === "kapus@sigizi.id") &&
      password === "password123"
    ) {
      const roleMap: Record<string, { id: string; nama: string; role: string }> = {
        "ahligizi@sigizi.id": { id: "usr-1", nama: "Ahli Gizi Puskesmas", role: "AHLI_GIZI" },
        "kader@sigizi.id": { id: "usr-2", nama: "Kader Posyandu", role: "KADER" },
        "kapus@sigizi.id": { id: "usr-3", nama: "Kepala Puskesmas", role: "KEPALA_PUSKESMAS" },
      };
      const akun = roleMap[cleanId];
      const token = await createToken(akun);
      const response = NextResponse.json({
        success: true,
        redirect: "/dashboard",
      });
      response.cookies.set("sigizi_token", token, { httpOnly: true, path: "/" });
      return response;
    }

    // 3. Login Tenaga Kesehatan / Kader dari Database Turso
    const resUser = await db.execute({
      sql: "SELECT * FROM users WHERE email = ? OR nip_nik = ? LIMIT 1",
      args: [cleanId, cleanId],
    });

    if (resUser.rows.length === 0) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan. Periksa kembali Email atau NIP/NIK." },
        { status: 401 }
      );
    }

    const user = resUser.rows[0];
    const storedHash = String(user.password_hash);
    const valid =
      password === storedHash || (await bcrypt.compare(password, storedHash));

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
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `Koneksi Database Error: ${message}` },
      { status: 500 }
    );
  }
}
