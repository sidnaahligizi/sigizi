export type UserRole =
  | "ADMIN"
  | "AHLI_GIZI"
  | "BIDAN"
  | "KADER"
  | "KEPALA_PUSKESMAS"
  | "DINKES"
  | "ORANG_TUA";

export interface MenuItem {
  name: string;
  href: string;
  roles: UserRole[];
}

export const ALL_MENUS: MenuItem[] = [
  {
    name: "Dashboard & SPM",
    href: "/dashboard",
    roles: ["ADMIN", "AHLI_GIZI", "BIDAN", "KADER", "KEPALA_PUSKESMAS", "DINKES"],
  },
  {
    name: "Skrining Gizi WHO",
    href: "/dashboard/skrining",
    roles: ["ADMIN", "AHLI_GIZI", "BIDAN", "KADER"],
  },
  {
    name: "Monitoring PMT Lokal",
    href: "/dashboard/pmt",
    roles: ["ADMIN", "AHLI_GIZI", "KADER"],
  },
  {
    name: "Monitoring Ibu Hamil",
    href: "/dashboard/bumil",
    roles: ["ADMIN", "AHLI_GIZI", "BIDAN"],
  },
  {
    name: "Monitoring Remaja",
    href: "/dashboard/remaja",
    roles: ["ADMIN", "AHLI_GIZI", "BIDAN"],
  },
  {
    name: "Rekam Medis Gizi (NCP)",
    href: "/dashboard/rekam-medis",
    roles: ["ADMIN", "AHLI_GIZI"],
  },
  {
    name: "Konsultasi & Antrian",
    href: "/dashboard/konsultasi",
    roles: ["ADMIN", "AHLI_GIZI", "BIDAN"],
  },
  {
    name: "Edukasi & Kelas Gizi",
    href: "/dashboard/edukasi",
    roles: ["ADMIN", "AHLI_GIZI", "BIDAN", "KADER"],
  },
  {
    name: "GIS Peta Wilayah",
    href: "/dashboard/gis",
    roles: ["ADMIN", "AHLI_GIZI", "KEPALA_PUSKESMAS", "DINKES"],
  },
  {
    name: "AI Assistant Gizi",
    href: "/dashboard/ai-assistant",
    roles: ["ADMIN", "AHLI_GIZI", "BIDAN", "KADER"],
  },
  {
    name: "Admin Data & Excel",
    href: "/dashboard/admin-data",
    roles: ["ADMIN"],
  },
];

export function canAccessPath(role: string, pathname: string): boolean {
  if (role === "ADMIN") return true;
  if (pathname === "/dashboard") return true;
  const matched = ALL_MENUS.find((m) => pathname.startsWith(m.href) && m.href !== "/dashboard");
  if (!matched) return false;
  return matched.roles.includes(role as UserRole);
}
