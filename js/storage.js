const KUNCI_PESANAN = "washwish_pesanan";

// Baca daftar pesanan. Data kosong atau rusak menghasilkan array kosong.
function ambilSemuaPesanan() {
  try {
    const teks = localStorage.getItem(KUNCI_PESANAN);
    if (teks === null) return [];

    const daftar = JSON.parse(teks);
    if (!Array.isArray(daftar)) return [];
    return daftar;
  } catch {
    return [];
  }
}

// Simpan seluruh daftar dalam format JSON.
function simpanSemuaPesanan(daftar) {
  localStorage.setItem(KUNCI_PESANAN, JSON.stringify(daftar));
}

// Tambahkan satu pesanan ke daftar tersimpan.
function tambahPesanan(pesanan) {
  const daftar = ambilSemuaPesanan();
  daftar.push(pesanan);
  simpanSemuaPesanan(daftar);
}

// Simpan kembali pesanan selain pesanan yang dipilih untuk dihapus.
function hapusPesanan(kode) {
  const daftar = ambilSemuaPesanan();
  const sisa = daftar.filter(function pertahankan(pesanan) {
    return pesanan.kode !== kode;
  });

  if (sisa.length !== daftar.length) simpanSemuaPesanan(sisa);
}

// Cari kode tanpa membedakan huruf besar dan kecil.
function cariPesananByKode(kode) {
  const target = String(kode).trim().toUpperCase();
  for (const pesanan of ambilSemuaPesanan()) {
    if (pesanan && typeof pesanan.kode === "string") {
      if (pesanan.kode.toUpperCase() === target) return pesanan;
    }
  }
  return null;
}

// Nomor baru mengikuti nomor terbesar yang masih tersimpan.
function buatKodeOrder() {
  let terbesar = 0;
  for (const pesanan of ambilSemuaPesanan()) {
    if (!pesanan) continue;
    const cocok = /^WW-(\d+)$/i.exec(pesanan.kode);
    if (cocok) terbesar = Math.max(terbesar, Number(cocok[1]));
  }

  if (terbesar >= 9999) {
    throw new RangeError("Nomor pesanan empat digit sudah habis.");
  }

  return "WW-" + String(terbesar + 1).padStart(4, "0");
}

// Pastikan kunci berasal dari katalog layanan.
function layananValid(kunci) {
  return typeof kunci === "string" && Object.hasOwn(LAYANAN, kunci);
}

// Hitung subtotal, diskon, ongkos antar, dan total di satu tempat.
function hitungBiaya(layananKey, berat, antarJemput) {
  const biaya = {
    tarif: 0, berat: 0, subtotal: 0, biayaAntar: 0, diskon: 0, total: 0
  };

  if (typeof berat === "string" && berat.trim() !== "") {
    berat = Number(berat);
  }

  if (!layananValid(layananKey) || !Number.isFinite(berat) || berat <= 0) {
    return biaya;
  }

  biaya.tarif = LAYANAN[layananKey].tarif;
  biaya.berat = berat;
  biaya.subtotal = biaya.tarif * berat;
  if (antarJemput === true) biaya.biayaAntar = BIAYA_ANTAR;

  if (berat >= BERAT_DISKON) {
    biaya.diskon = biaya.subtotal * PERSEN_DISKON / 100;
  }

  biaya.total = biaya.subtotal - biaya.diskon + biaya.biayaAntar;
  return biaya;
}

// Utamakan berat hasil timbang jika tersedia.
function hitungTotalPesanan(pesanan) {
  const berat = pesanan.beratAktual ?? pesanan.estimasiBerat;
  return hitungBiaya(pesanan.layanan, berat, pesanan.antarJemput);
}

// Data demo hanya dibuat jika kunci penyimpanan belum pernah ada.
function seedDataContoh() {
  if (localStorage.getItem(KUNCI_PESANAN) !== null) return;

  const contoh = [
    {
      kode: "WW-0001", nama: "Ayu Lestari", hp: "081200000101",
      alamat: "Jalan Kenanga 12", layanan: "reguler", estimasiBerat: 5,
      beratAktual: null, antarJemput: true, tanggal: "2026-12-04",
      jadwal: "Pagi", catatan: "Mohon hubungi sebelum datang.", status: "Diterima"
    },
    {
      kode: "WW-0002", nama: "Rizki Pratama", hp: "081200000102",
      alamat: "", layanan: "lipat", estimasiBerat: 4,
      beratAktual: 4.2, antarJemput: false, tanggal: "2026-12-03",
      jadwal: "Siang", catatan: "", status: "Dicuci"
    },
    {
      kode: "WW-0003", nama: "Dewi Anggraini", hp: "081200000103",
      alamat: "", layanan: "reguler", estimasiBerat: 10,
      beratAktual: 10.5, antarJemput: false, tanggal: "2026-12-02",
      jadwal: "Pagi", catatan: "Saya ambil sendiri.", status: "Siap Diambil"
    },
    {
      kode: "WW-0004", nama: "Bima Saputra", hp: "081200000104",
      alamat: "Jalan Melati 24", layanan: "express", estimasiBerat: 3,
      beratAktual: 3.1, antarJemput: true, tanggal: "2026-12-01",
      jadwal: "Pagi", catatan: "", status: "Selesai"
    }
  ];

  for (const pesanan of contoh) {
    const jamMulai = pesanan.jadwal === "Siang" ? "12:00" : "08:00";
    const mulai = new Date(pesanan.tanggal + "T" + jamMulai + ":00+07:00");
    pesanan.dibuat = mulai.toISOString();
    pesanan.riwayat = [];

    for (const status of STATUS_LIST) {
      const selisihJam = pesanan.riwayat.length;
      const waktu = new Date(mulai.getTime() + selisihJam * 3600000);
      pesanan.riwayat.push({ status, waktu: waktu.toISOString() });
      if (status === pesanan.status) break;
    }
  }

  simpanSemuaPesanan(contoh);
}