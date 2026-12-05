// Kunci layanan dipakai di formulir, URL, dan data pesanan.
const LAYANAN = {
  reguler: {
    nama: "Cuci + Setrika Reguler",
    tarif: 7000,
    durasi: "2 hari",
    deskripsi: "Pakaian dicuci, dikeringkan, lalu disetrika hingga rapi.",
    gambar: "img/layanan-reguler.jpg"
  },
  lipat: {
    nama: "Cuci Lipat",
    tarif: 5000,
    durasi: "2 hari",
    deskripsi: "Pakaian dicuci, dikeringkan, dan dilipat agar siap disimpan.",
    gambar: "img/layanan-lipat.jpg"
  },
  setrika: {
    nama: "Setrika Saja",
    tarif: 4000,
    durasi: "1 hari",
    deskripsi: "Bawa pakaian bersih dan kering untuk disetrika dan dilipat.",
    gambar: "img/layanan-setrika.jpg"
  },
  express: {
    nama: "Express",
    tarif: 10000,
    durasi: "Selesai hari itu",
    deskripsi: "Pakaian dicuci dan dirapikan dengan pengerjaan pada hari yang sama.",
    gambar: "img/layanan-express.jpg"
  }
};

// Diskon dihitung dari subtotal cucian sebelum biaya antar-jemput.
const BIAYA_ANTAR = 5000;
const BERAT_MIN = 2;
const BERAT_MAX = 50;
const BERAT_DISKON = 10;
const PERSEN_DISKON = 10;

// Urutan ini juga digunakan untuk menyusun riwayat pelacakan.
const STATUS_LIST = [
  "Diterima",
  "Dicuci",
  "Dikeringkan",
  "Disetrika",
  "Siap Diambil",
  "Selesai"
];

const PIN_ADMIN = "2026";