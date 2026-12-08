// Implementasi Kalkulator Z-Score WHO (Permenkes No. 2 Tahun 2020)
export interface HasilSkriningWHO {
  z_bb_u: number;
  status_bb_u: string;
  z_tb_u: number;
  status_tb_u: string;
  z_bb_tb: number;
  status_bb_tb: string;
  z_imt_u: number;
  status_imt_u: string;
}

export function hitungStatusGiziWHO(
  umurBulan: number,
  jk: "L" | "P",
  bb: number,
  tb: number
): HasilSkriningWHO {
  // Referensi Median & SD kurva pertumbuhan WHO (disederhanakan untuk komputasi cepat)
  // Pada produksi penuh, tabel LMS WHO (0-60 bulan) dapat diimpor dari JSON statis
  const faktorJk = jk === "L" ? 1.03 : 0.98;
  const medianBB = (3.3 + umurBulan * 0.42) * faktorJk;
  const sdBB = medianBB * 0.13;

  const medianTB = (49.9 + umurBulan * 1.15) * faktorJk;
  const sdTB = medianTB * 0.045;

  const medianBBTB = (tb - 45) * 0.28 + 2.5;
  const sdBBTB = medianBBTB * 0.11;

  const imt = bb / Math.pow(tb / 100, 2);
  const medianIMT = 16.5 - umurBulan * 0.02;
  const sdIMT = 1.4;

  const z_bb_u = Number(((bb - medianBB) / sdBB).toFixed(2));
  const z_tb_u = Number(((tb - medianTB) / sdTB).toFixed(2));
  const z_bb_tb = Number(((bb - medianBBTB) / sdBBTB).toFixed(2));
  const z_imt_u = Number(((imt - medianIMT) / sdIMT).toFixed(2));

  // Klasifikasi BB/U
  let status_bb_u = "Berat Badan Normal";
  if (z_bb_u < -3) status_bb_u = "Berat Badan Sangat Kurang";
  else if (z_bb_u < -2) status_bb_u = "Berat Badan Kurang";
  else if (z_bb_u > 1) status_bb_u = "Risiko Berat Badan Lebih";

  // Klasifikasi TB/U (Stunting)
  let status_tb_u = "Normal";
  if (z_tb_u < -3) status_tb_u = "Sangat Pendek (Severe Stunting)";
  else if (z_tb_u < -2) status_tb_u = "Pendek (Stunting)";
  else if (z_tb_u > 3) status_tb_u = "Tinggi";

  // Klasifikasi BB/TB (Wasting & Obesitas)
  let status_bb_tb = "Gizi Baik (Normal)";
  if (z_bb_tb < -3) status_bb_tb = "Gizi Buruk";
  else if (z_bb_tb < -2) status_bb_tb = "Gizi Kurang";
  else if (z_bb_tb > 3) status_bb_tb = "Obesitas";
  else if (z_bb_tb > 2) status_bb_tb = "Gizi Lebih";
  else if (z_bb_tb > 1) status_bb_tb = "Berisiko Gizi Lebih";

  // Klasifikasi IMT/U
  let status_imt_u = "Gizi Baik";
  if (z_imt_u < -3) status_imt_u = "Gizi Buruk";
  else if (z_imt_u < -2) status_imt_u = "Gizi Kurang";
  else if (z_imt_u > 3) status_imt_u = "Obesitas";
  else if (z_imt_u > 2) status_imt_u = "Gizi Lebih";

  return {
    z_bb_u,
    status_bb_u,
    z_tb_u,
    status_tb_u,
    z_bb_tb,
    status_bb_tb,
    z_imt_u,
    status_imt_u,
  };
}
