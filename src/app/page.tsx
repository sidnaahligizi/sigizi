"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const [tab, setTab] = useState<"NAKES" | "ORANG_TUA">("NAKES");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipeLogin: tab, identifier, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Gagal masuk");
    } else {
      router.push(data.redirect);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100 flex flex-col justify-between">
      <header className="p-6 max-w-6xl mx-auto w-full flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-800 tracking-tight">
            SI-GIZI CERDAS
          </h1>
          <p className="text-xs text-emerald-600 font-medium">
            Inovasi SI-PENDEKAR 2.0 • Terintegrasi SATUSEHAT Ready
          </p>
        </div>
        <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-full">
          Paperless • Real-Time
        </span>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-8 grid md:grid-cols-2 gap-10 items-center">
        <div className="space-y-4">
          <span className="inline-block bg-teal-600 text-white text-xs px-3 py-1 rounded-md font-semibold">
            SISTEM INFORMASI GIZI TERINTEGRASI
          </span>
          <h2 className="text-4xl font-bold text-slate-800 leading-tight">
            Cegah Stunting & Pantau Tumbuh Kembang Anak Secara Real-Time
          </h2>
          <p className="text-slate-600">
            Platform digital terpadu untuk Ahli Gizi, Kader Posyandu, Bidan,
            Kepala Puskesmas, dan Orang Tua dalam skrining WHO otomatis,
            monitoring PMT Lokal, edukasi gizi, dan pemetaan wilayah prioritas.
          </p>
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="bg-white/80 p-3 rounded-xl border border-emerald-100">
              <p className="font-bold text-emerald-700 text-lg">WHO</p>
              <p className="text-xs text-slate-500">Skrining Z-Score Otomatis</p>
            </div>
            <div className="bg-white/80 p-3 rounded-xl border border-emerald-100">
              <p className="font-bold text-emerald-700 text-lg">Comstock</p>
              <p className="text-xs text-slate-500">Monitoring PMT Lokal</p>
            </div>
            <div className="bg-white/80 p-3 rounded-xl border border-emerald-100">
              <p className="font-bold text-emerald-700 text-lg">AI Gizi</p>
              <p className="text-xs text-slate-500">Asisten Kader & Nakes</p>
            </div>
          </div>
        </div>

        {/* Card Login */}
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
          <div className="flex rounded-lg bg-slate-100 p-1 mb-6">
            <button
              type="button"
              onClick={() => setTab("NAKES")}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition ${
                tab === "NAKES"
                  ? "bg-emerald-600 text-white shadow"
                  : "text-slate-600"
              }`}
            >
              Nakes / Kader / Kapus
            </button>
            <button
              type="button"
              onClick={() => setTab("ORANG_TUA")}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition ${
                tab === "ORANG_TUA"
                  ? "bg-emerald-600 text-white shadow"
                  : "text-slate-600"
              }`}
            >
              Portal Orang Tua (NIK)
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {tab === "NAKES"
                  ? "Email atau NIP/NIK Petugas"
                  : "Masukkan NIK Balita atau NIK Ibu"}
              </label>
              <input
                type="text"
                required
                placeholder={
                  tab === "NAKES"
                    ? "ahligizi@sigizi.id"
                    : "Contoh: 3578015005240001"
                }
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            {tab === "NAKES" && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition"
            >
              {loading
                ? "Memproses..."
                : tab === "NAKES"
                ? "Masuk ke Sistem"
                : "Cek KMS & Jadwal Anak"}
            </button>
          </form>
        </div>
      </section>

      <footer className="text-center py-4 text-xs text-slate-500">
        © 2026 SI-GIZI CERDAS • Transformasi Digital Pelayanan Gizi Masyarakat
      </footer>
    </main>
  );
}
