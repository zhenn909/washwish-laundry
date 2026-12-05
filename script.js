/* ==========================================================
   BAGIAN 1, DATA
   ========================================================== */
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

/* ==========================================================
   BAGIAN 2, PENYIMPANAN
   ========================================================== */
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

/* ==========================================================
   BAGIAN 3, TAMPILAN BERSAMA
   ========================================================== */
// Format rupiah tanpa pecahan untuk seluruh halaman.
function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  }).format(angka);
}

// Tampilkan waktu pemesanan dan riwayat dalam WIB.
function formatWaktu(isoString) {
  if (typeof isoString !== "string" || !isoString.trim()) return "-";
  const waktu = new Date(isoString);
  if (!Number.isFinite(waktu.getTime())) return "-";

  const tanggal = waktu.toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric"
  });
  const jam = waktu.toLocaleTimeString("id-ID", {
    timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });
  return tanggal + ", " + jam + " WIB";
}

// Buat elemen dengan teks biasa agar masukan pengguna tidak dibaca sebagai HTML.
function buatElemen(tag, teks, kelas) {
  const elemen = document.createElement(tag);
  if (teks !== undefined) elemen.textContent = teks;
  if (kelas) elemen.className = kelas;
  return elemen;
}

// Pakai pesan yang sudah ada; estimator memerlukan elemen pesan baru.
function tampilkanError(inputEl, pesan) {
  let wadah = inputEl.nextElementSibling;

  if (!wadah || !wadah.matches(".pesan-error")) {
    wadah = buatElemen("small", "", "pesan-error");
    wadah.id = inputEl.id + "-error";
    inputEl.after(wadah);
    inputEl.setAttribute("aria-describedby", wadah.id);
  }

  inputEl.classList.add("error");
  inputEl.setAttribute("aria-invalid", "true");
  wadah.textContent = pesan;
}

// Bersihkan penanda dan pesan untuk satu kolom.
function hapusError(inputEl) {
  inputEl.classList.remove("error");
  inputEl.removeAttribute("aria-invalid");

  const wadah = inputEl.nextElementSibling;
  if (wadah && wadah.matches(".pesan-error")) wadah.textContent = "";
}

// Bersihkan semua kolom yang sebelumnya ditandai salah.
function hapusSemuaError(formEl) {
  for (const input of formEl.querySelectorAll(".error")) {
    hapusError(input);
  }
}

// Warna badge tahap 2 mengikuti atribut data-status.
function buatBadgeStatus(status) {
  const badge = buatElemen("span", status, "badge status");
  badge.dataset.status = status;
  badge.dataset.field = "status";
  return badge;
}

// Tambahkan opsi katalog setelah opsi awal "Pilih layanan".
function isiPilihanLayanan(select) {
  for (const [kunci, layanan] of Object.entries(LAYANAN)) {
    const opsi = buatElemen("option", layanan.nama);
    opsi.value = kunci;
    select.append(opsi);
  }
}

// Samakan batas berat HTML dengan konfigurasi tahap ini.
function aturBatasBerat(input) {
  input.min = BERAT_MIN;
  input.max = BERAT_MAX;
}

// Gunakan pemeriksaan berat yang sama pada kedua formulir.
function beratValid(berat) {
  return Number.isFinite(berat) && berat >= BERAT_MIN && berat <= BERAT_MAX;
}

// Buka atau tutup navigasi dan perbarui status untuk pembaca layar.
function ubahMenu() {
  const menu = document.querySelector("#menuUtama");
  const terbuka = menu.classList.toggle("buka");
  this.setAttribute("aria-expanded", String(terbuka));
}

// Siapkan navigasi dan data demo sekali saat dokumen siap.
function siapkanAntarmuka() {
  const tombol = document.querySelector(".menu-toggle");
  if (tombol && document.querySelector("#menuUtama")) {
    tombol.addEventListener("click", ubahMenu);
  }

  try {
    seedDataContoh();
  } catch {
    // Halaman tetap bisa dibaca jika browser memblokir penyimpanan.
    console.warn("Penyimpanan lokal untuk data demo tidak tersedia.");
  }
}

/* ==========================================================
   BAGIAN 4, HALAMAN BERANDA
   ========================================================== */
function initBeranda() {
  // Buat kartu layanan dari katalog tahap 3.
  function tampilkanKartuLayanan() {
    const daftar = document.querySelector("#daftarLayanan");

    for (const [kunci, layanan] of Object.entries(LAYANAN)) {
      const kartu = document.createElement("article");
      const gambar = document.createElement("img");
      gambar.src = layanan.gambar;
      gambar.alt = "Ilustrasi layanan " + layanan.nama;
      gambar.loading = "lazy";

      const harga = formatRupiah(layanan.tarif).replace(/\s/g, "") + " / kg";
      const tautan = buatElemen("a", "Pilih layanan", "tombol");
      tautan.href = "pesan.html?layanan=" + encodeURIComponent(kunci);
      tautan.setAttribute("aria-label", "Pilih layanan " + layanan.nama);

      kartu.append(
        gambar,
        buatElemen("h3", layanan.nama),
        buatElemen("p", harga, "harga"),
        buatElemen("p", layanan.durasi, "durasi"),
        buatElemen("p", layanan.deskripsi),
        tautan
      );
      daftar.append(kartu);
    }
  }

  // Tampilkan rincian biaya dengan elemen daftar.
  function tampilkanRincianEstimator(biaya) {
    const hasil = document.querySelector("#hasilEstimator");
    const daftar = document.createElement("dl");
    const rincian = [
      ["Tarif per kg", formatRupiah(biaya.tarif)],
      ["Berat", biaya.berat.toLocaleString("id-ID") + " kg"],
      ["Subtotal", formatRupiah(biaya.subtotal)],
      ["Antar-jemput", formatRupiah(biaya.biayaAntar)],
      ["Diskon", formatRupiah(biaya.diskon)],
      ["Total", formatRupiah(biaya.total)]
    ];

    for (const [label, nilai] of rincian) {
      daftar.append(buatElemen("dt", label), buatElemen("dd", nilai));
    }

    hasil.replaceChildren(buatElemen("h3", "Rincian estimasi"), daftar);
  }

  // Validasi formulir sebelum menghitung estimasi.
  function hitungEstimator(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const layanan = form.querySelector("#estLayanan");
    const berat = form.querySelector("#estBerat");
    const antar = form.querySelector("#estAntar");
    hapusSemuaError(form);

    if (!layananValid(layanan.value)) {
      tampilkanError(layanan, "Pilih layanan terlebih dahulu.");
    }
    if (!beratValid(berat.valueAsNumber)) {
      tampilkanError(berat, `Masukkan berat antara ${BERAT_MIN} dan ${BERAT_MAX} kg.`);
    }

    const salah = form.querySelector(".error");
    if (salah) {
      document.querySelector("#hasilEstimator").replaceChildren();
      salah.focus();
      return;
    }

    tampilkanRincianEstimator(hitungBiaya(layanan.value, berat.valueAsNumber, antar.checked));
  }

  // Hapus hasil lama saat masukan berubah.
  function bersihkanEstimator(event) {
    hapusError(event.target);
    document.querySelector("#hasilEstimator").replaceChildren();
  }

  // Siapkan kartu dan estimator.
  function siapkanBeranda() {
    tampilkanKartuLayanan();
    isiPilihanLayanan(document.querySelector("#estLayanan"));
    aturBatasBerat(document.querySelector("#estBerat"));

    const form = document.querySelector("#formEstimator");
    form.noValidate = true;
    form.addEventListener("submit", hitungEstimator);
    form.addEventListener("input", bersihkanEstimator);
  }

  siapkanBeranda();

}

/* ==========================================================
   BAGIAN 5, HALAMAN PESAN
   ========================================================== */
function initPesan() {
  // Susun tanggal lokal tanpa konversi UTC yang bisa menggeser hari.
  function tanggalHariIni() {
    const hari = new Date();
    const tahun = hari.getFullYear();
    const bulan = String(hari.getMonth() + 1).padStart(2, "0");
    const tanggal = String(hari.getDate()).padStart(2, "0");
    return `${tahun}-${bulan}-${tanggal}`;
  }

  // Ambil nilai formulir dan bersihkan spasi atau strip pada nomor HP.
  function bacaFormPesan(form) {
    return {
      nama: form.elements.nama.value.trim(),
      hp: form.elements.hp.value.replace(/[\s-]/g, ""),
      alamat: form.elements.alamat.value.trim(),
      layanan: form.elements.layanan.value,
      estimasiBerat: form.elements.estimasiBerat.valueAsNumber,
      antarJemput: form.elements.antarJemput.checked,
      tanggal: form.elements.tanggal.value,
      jadwal: form.elements.jadwal.value,
      catatan: form.elements.catatan.value.trim()
    };
  }

  // Isi seluruh ringkasan hanya jika layanan dan berat sudah valid.
  function perbaruiRingkasan() {
    const form = document.querySelector("#formPesan");
    const data = bacaFormPesan(form);
    const lengkap = layananValid(data.layanan) && beratValid(data.estimasiBerat);
    const biaya = hitungBiaya(data.layanan, data.estimasiBerat, data.antarJemput);

    const nilai = {
      rbTarif: formatRupiah(biaya.tarif) + " / kg",
      rbBerat: biaya.berat.toLocaleString("id-ID") + " kg",
      rbAntar: formatRupiah(biaya.biayaAntar),
      rbDiskon: formatRupiah(biaya.diskon),
      rbTotal: formatRupiah(biaya.total)
    };

    for (const [id, teks] of Object.entries(nilai)) {
      document.getElementById(id).textContent = lengkap ? teks : "—";
    }
  }

  // Tandai semua kolom yang perlu diperbaiki dalam satu kali submit.
  function validasiPesanan(form, data) {
    const kolom = form.elements;
    hapusSemuaError(form);

    if (data.nama.length < 3) {
      tampilkanError(kolom.nama, "Isi nama pelanggan minimal 3 karakter.");
    }

    if (!/^(\+62|62|0)8\d{8,11}$/.test(data.hp)) {
      tampilkanError(kolom.hp, "Masukkan nomor HP Indonesia, misalnya 081234567890.");
    }

    if (data.antarJemput && data.alamat.length < 10) {
      tampilkanError(kolom.alamat, "Isi alamat penjemputan minimal 10 karakter.");
    }

    if (!layananValid(data.layanan)) {
      tampilkanError(kolom.layanan, "Pilih layanan laundry.");
    }

    if (!beratValid(data.estimasiBerat)) {
      tampilkanError(kolom.estimasiBerat, `Masukkan berat antara ${BERAT_MIN} dan ${BERAT_MAX} kg.`);
    }

    const hariIni = tanggalHariIni();
    kolom.tanggal.min = hariIni;
    if (!data.tanggal || data.tanggal < hariIni) {
      tampilkanError(kolom.tanggal, "Pilih tanggal hari ini atau setelahnya.");
    }

    if (!data.jadwal) {
      tampilkanError(kolom.jadwal, "Pilih jadwal penyerahan atau penjemputan.");
    }

    const salah = form.querySelector(".error");
    if (salah) salah.focus();
    return !salah;
  }

  // Simpan pesanan dahulu, lalu tampilkan kode dan tautan pelacakan.
  function kirimPesanan(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = bacaFormPesan(form);
    const pesanSimpan = document.querySelector("#pesanSimpan");
    pesanSimpan.textContent = "";
    if (!validasiPesanan(form, data)) return;

    const sekarang = new Date().toISOString();
    let kode;

    try {
      kode = buatKodeOrder();
      const pesanan = {
        ...data,
        kode,
        beratAktual: null,
        status: "Diterima",
        riwayat: [{ status: "Diterima", waktu: sekarang }],
        dibuat: sekarang
      };
      tambahPesanan(pesanan);
    } catch (kesalahan) {
      if (kesalahan instanceof RangeError) {
        pesanSimpan.textContent = kesalahan.message;
      } else {
        pesanSimpan.textContent = "Pesanan belum tersimpan. Periksa izin atau kapasitas penyimpanan browser, lalu coba lagi.";
      }
      return;
    }

    document.querySelector("#kodeSukses").textContent = kode;
    const sukses = document.querySelector("#sukses");
    const tautan = sukses.querySelector("a");
    tautan.href = "lacak.html?kode=" + encodeURIComponent(kode);

    form.hidden = true;
    sukses.hidden = false;
    tautan.focus();
  }

  // Bersihkan kesalahan ketika nilai kolom diperbaiki.
  function saatKolomDiubah(event) {
    hapusError(event.target);

    if (event.target.id === "antarJemput" && !event.target.checked) {
      hapusError(document.querySelector("#alamat"));
    }
  }

  // Ambil layanan dari URL dan hubungkan formulir ke ringkasan biaya.
  function siapkanPemesanan() {
    const form = document.querySelector("#formPesan");
    const kolom = form.elements;
    isiPilihanLayanan(kolom.layanan);
    aturBatasBerat(kolom.estimasiBerat);
    kolom.tanggal.min = tanggalHariIni();

    const pilihan = new URLSearchParams(location.search).get("layanan");
    if (layananValid(pilihan)) kolom.layanan.value = pilihan;

    const pesanSimpan = buatElemen("p", "", "pesan-error");
    pesanSimpan.id = "pesanSimpan";
    pesanSimpan.setAttribute("role", "alert");
    form.append(pesanSimpan);

    for (const input of [kolom.layanan, kolom.estimasiBerat, kolom.antarJemput]) {
      input.addEventListener("input", perbaruiRingkasan);
      input.addEventListener("change", perbaruiRingkasan);
    }

    form.addEventListener("input", saatKolomDiubah);
    form.addEventListener("submit", kirimPesanan);
    perbaruiRingkasan();
  }

  siapkanPemesanan();
}

/* ==========================================================
   BAGIAN 6, HALAMAN LACAK
   ========================================================== */
function initLacak() {
  // jQuery: transisi hasil pelacakan
  // Susun tahap pelacakan dan tampilkan waktu yang tercatat.
  function isiTimeline(daftar, pesanan) {
    const posisiSekarang = STATUS_LIST.indexOf(pesanan.status);
    const waktuPerStatus = new Map();

    for (const entri of pesanan.riwayat) {
      waktuPerStatus.set(entri.status, entri.waktu);
    }

    for (const [posisi, status] of STATUS_LIST.entries()) {
      const langkah = document.createElement("li");
      langkah.append(buatElemen("strong", status));

      if (posisi < posisiSekarang) {
        langkah.classList.add("selesai");
      } else if (posisi === posisiSekarang) {
        langkah.classList.add("sekarang");
        langkah.setAttribute("aria-current", "step");
        langkah.append(" — status sekarang");
      } else {
        langkah.classList.add("menunggu");
        langkah.append(" — belum diproses");
      }

      const waktu = waktuPerStatus.get(status);
      if (waktu) {
        const tanggal = buatElemen("time", formatWaktu(waktu));
        tanggal.dateTime = waktu;
        langkah.append(tanggal);
      }

      daftar.append(langkah);
    }
  }

  // Isi salinan templat menggunakan teks dan elemen DOM.
  function tampilkanPesanan(pesanan) {
    const templat = document.querySelector("#tplHasil");
    const salinan = templat.content.cloneNode(true);
    const biaya = hitungTotalPesanan(pesanan);
    const estimasi = pesanan.beratAktual == null;

    salinan.querySelector('[data-field="kode"]').textContent = pesanan.kode;
    salinan.querySelector('[data-field="nama"]').textContent = pesanan.nama;
    salinan.querySelector('[data-field="layanan"]').textContent = LAYANAN[pesanan.layanan].nama;

    salinan.querySelector('[data-field="dibuat"]').textContent = formatWaktu(pesanan.dibuat);
    const berat = biaya.berat.toLocaleString("id-ID");
    salinan.querySelector('[data-field="berat"]').textContent = estimasi ? "estimasi " + berat : berat;

    const total = formatRupiah(biaya.total);
    salinan.querySelector('[data-field="total"]').textContent = estimasi ? total + " (estimasi)" : total;

    salinan.querySelector('[data-field="status"]').replaceWith(buatBadgeStatus(pesanan.status));
    isiTimeline(salinan.querySelector(".timeline"), pesanan);
    document.querySelector("#hasilLacak").replaceChildren(salinan);
    animasiHasil();
  }

  // Cari kode dan panggil animasi setelah isi hasil tersedia.
  function jalankanPencarian() {
    const input = document.querySelector("#kodeOrder");
    const hasil = document.querySelector("#hasilLacak");
    const kode = input.value.trim().toUpperCase();
    input.value = kode;
    hapusError(input);
    hasil.replaceChildren();

    if (!kode || !/^WW-\d{4}$/i.test(kode)) {
      tampilkanError(input, kode ? "Gunakan format WW-0001." : "Masukkan kode pesanan.");
      input.focus();
      return;
    }

    const pesanan = cariPesananByKode(kode);
    if (pesanan) {
      tampilkanPesanan(pesanan);
    } else {
      hasil.textContent = "Kode tidak ditemukan";
      animasiHasil();
    }

  }

  // Jalankan pencarian tanpa berpindah halaman.
  function kirimPencarian(event) {
    event.preventDefault();
    jalankanPencarian();
  }

  // Bersihkan hasil sebelumnya ketika kode diedit.
  function saatKodeDiubah(event) {
    hapusError(event.target);
    document.querySelector("#hasilLacak").replaceChildren();
  }

  // Hubungkan formulir dan baca kode dari URL jika tersedia.
  function siapkanPelacakan() {
    const input = document.querySelector("#kodeOrder");
    document.querySelector("#formLacak").addEventListener("submit", kirimPencarian);
    input.addEventListener("input", saatKodeDiubah);

    const kode = new URLSearchParams(location.search).get("kode");
    if (kode !== null) {
      input.value = kode;
      jalankanPencarian();
    }
  }

  function animasiHasil() {
    const durasi = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300;
    $("#hasilLacak").stop(true, true).hide().fadeIn(durasi);
  }

  siapkanPelacakan();
}

/* ==========================================================
   BAGIAN 7, HALAMAN ADMIN
   ========================================================== */
function initAdmin() {
  // jQuery: pencarian dan filter tabel admin
  const KUNCI_ADMIN = "washwish_admin";
  let kodeTerbuka = "";

  // Atur tampilan login dan dasbor berdasarkan sesi pada tab ini.
  function tampilkanAreaAdmin(masuk) {
    document.querySelector("#areaLogin").hidden = masuk;
    document.querySelector("#dashboardAdmin").hidden = !masuk;

    if (masuk) {
      renderDashboard();
      document.querySelector("#btnKeluar").focus();
    } else {
      document.querySelector("#pin").focus();
    }
  }

  // Periksa PIN dan buat sesi admin setelah PIN cocok.
  function masukAdmin(event) {
    event.preventDefault();
    const pin = document.querySelector("#pin");
    hapusError(pin);

    if (!pin.value.trim()) {
      tampilkanError(pin, "Isi PIN admin.");
    } else if (pin.value !== PIN_ADMIN) {
      pin.value = "";
      tampilkanError(pin, "PIN salah");
    } else {
      sessionStorage.setItem(KUNCI_ADMIN, "1");
      pin.value = "";
      tampilkanAreaAdmin(true);
      return;
    }

    pin.focus();
  }

  // Akhiri sesi dan bersihkan pilihan pencarian.
  function keluarAdmin() {
    sessionStorage.removeItem(KUNCI_ADMIN);
    document.querySelector("#modalDetail").hidden = true;
    kodeTerbuka = "";
    document.querySelector("#cariPesanan").value = "";
    document.querySelector("#filterStatus").value = "";
    document.querySelector("#bodyPesanan").replaceChildren();
    tampilkanAreaAdmin(false);
  }

  // Jumlahkan berat seluruh pesanan dan pendapatan pesanan selesai.
  function renderStatistik(daftar) {
    let kilogram = 0;
    let pendapatan = 0;

    for (const pesanan of daftar) {
      kilogram += Number(pesanan.beratAktual ?? pesanan.estimasiBerat);
      if (pesanan.status === "Selesai") {
        pendapatan += hitungTotalPesanan(pesanan).total;
      }
    }

    document.querySelector("#statTotalOrder").textContent = daftar.length;
    document.querySelector("#statTotalKg").textContent = kilogram.toLocaleString("id-ID");
    document.querySelector("#statPendapatan").textContent = formatRupiah(pendapatan);
  }

  // Simpan kode pesanan pada tombol agar dapat dibaca listener tabel.
  function buatTombolAksi(teks, aksi, kode) {
    const tombol = buatElemen("button", teks);
    tombol.type = "button";
    tombol.dataset.aksi = aksi;
    tombol.dataset.kode = kode;
    return tombol;
  }

  // Susun delapan sel tabel dan dua atribut untuk pencarian.
  function buatBarisPesanan(pesanan) {
    const baris = document.createElement("tr");
    baris.dataset.status = pesanan.status;
    baris.dataset.teks = (pesanan.kode + " " + pesanan.nama).toLowerCase();

    const biaya = hitungTotalPesanan(pesanan);
    let berat = biaya.berat.toLocaleString("id-ID") + " kg";
    if (pesanan.beratAktual == null) berat = "est. " + berat;

    const status = document.createElement("td");
    status.append(buatBadgeStatus(pesanan.status));

    const aksi = document.createElement("td");
    aksi.append(
      buatTombolAksi("Detail", "detail", pesanan.kode),
      document.createTextNode(" "),
      buatTombolAksi("Hapus", "hapus", pesanan.kode)
    );

    baris.append(
      buatElemen("td", pesanan.kode),
      buatElemen("td", formatWaktu(pesanan.dibuat)),
      buatElemen("td", pesanan.nama),
      buatElemen("td", LAYANAN[pesanan.layanan].nama),
      buatElemen("td", berat),
      buatElemen("td", formatRupiah(biaya.total)),
      status,
      aksi
    );
    return baris;
  }

  // Tampilkan pesanan terbaru dahulu dan terapkan kembali filter aktif.
  function renderTabel(daftar) {
    const badan = document.querySelector("#bodyPesanan");
    badan.replaceChildren();

    const terbaru = daftar.slice().sort(function bandingkan(a, b) {
      // Waktu dibuat tersimpan sebagai ISO UTC.
      return (b.dibuat || "").localeCompare(a.dibuat || "");
    });

    if (terbaru.length === 0) {
      const baris = document.createElement("tr");
      const sel = buatElemen("td", "Belum ada pesanan");
      sel.colSpan = 8;
      baris.append(sel);
      badan.append(baris);
    }

    for (const pesanan of terbaru) {
      badan.append(buatBarisPesanan(pesanan));
    }

    terapkanFilterTabel();
  }

  // Statistik dan tabel memakai daftar dari pembacaan yang sama.
  function renderDashboard() {
    const daftar = ambilSemuaPesanan();
    renderStatistik(daftar);
    renderTabel(daftar);
  }

  // Isi modal dari pesanan yang dipilih.
  function bukaDetail(kode) {
    const pesanan = cariPesananByKode(kode);
    if (!pesanan) {
      renderDashboard();
      return;
    }

    kodeTerbuka = pesanan.kode;
    document.querySelector("#mdKode").textContent = pesanan.kode;

    const info = document.querySelector("#mdInfo");
    info.replaceChildren();
    const rincian = [
      ["Dipesan pada", formatWaktu(pesanan.dibuat)],
      ["Nama", pesanan.nama],
      ["Nomor HP", pesanan.hp],
      ["Alamat", pesanan.alamat || "—"],
      ["Tanggal", pesanan.tanggal],
      ["Jadwal", pesanan.jadwal],
      ["Catatan", pesanan.catatan || "—"],
      ["Layanan", LAYANAN[pesanan.layanan].nama]
    ];

    for (const [label, nilai] of rincian) {
      info.append(buatElemen("dt", label), buatElemen("dd", nilai));
    }

    const input = document.querySelector("#inputBerat");
    input.value = pesanan.beratAktual ?? "";

    const pilihan = document.querySelector("#pilihStatus");
    pilihan.replaceChildren();
    for (const status of STATUS_LIST) {
      const opsi = buatElemen("option", status);
      opsi.value = status;
      pilihan.append(opsi);
    }
    pilihan.value = pesanan.status;

    hapusSemuaError(document.querySelector("#formBerat"));
    document.querySelector("#modalDetail").hidden = false;
    input.focus();
  }

  // Tangani semua tombol Detail dan Hapus melalui satu listener.
  function saatTabelDiklik(event) {
    const tombol = event.target.closest("button[data-kode]");
    if (!tombol) return;

    const kode = tombol.dataset.kode;
    if (tombol.dataset.aksi === "detail") {
      bukaDetail(kode);
    } else if (tombol.dataset.aksi === "hapus" && confirm(`Hapus pesanan ${kode}?`)) {
      hapusPesanan(kode);
      renderDashboard();
    }
  }

  // Kembalikan fokus ke tombol asal, atau ke pencarian jika baris tersaring.
  function tutupModal() {
    document.querySelector("#modalDetail").hidden = true;
    let tujuan = document.querySelector("#cariPesanan");

    for (const tombol of document.querySelectorAll('#bodyPesanan [data-aksi="detail"]')) {
      if (tombol.dataset.kode === kodeTerbuka && tombol.getClientRects().length) {
        tujuan = tombol;
        break;
      }
    }

    kodeTerbuka = "";
    tujuan.focus();
  }

  // Periksa berat dan status sebelum memperbarui data tersimpan.
  function simpanDetail(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.querySelector("#inputBerat");
    const pilihan = form.querySelector("#pilihStatus");
    hapusSemuaError(form);

    const berat = input.value === "" ? null : input.valueAsNumber;

    if (input.validity.badInput || (berat !== null && !beratValid(berat))) {
      tampilkanError(input, `Masukkan berat antara ${BERAT_MIN} dan ${BERAT_MAX} kg.`);
    } else if (berat === null && pilihan.value !== "Diterima") {
      tampilkanError(input, "Catat berat aktual dulu sebelum mengubah status");
    }

    if (!STATUS_LIST.includes(pilihan.value)) {
      tampilkanError(pilihan, "Pilih status pesanan.");
    }

    const salah = form.querySelector(".error");
    if (salah) {
      salah.focus();
      return;
    }

    // Baca kembali daftar agar perubahan pada pesanan lain ikut dipertahankan.
    const daftar = ambilSemuaPesanan();
    for (const pesanan of daftar) {
      if (pesanan.kode !== kodeTerbuka) continue;

      pesanan.beratAktual = berat;
      if (pesanan.status !== pilihan.value) {
        pesanan.status = pilihan.value;
        pesanan.riwayat.push({
          status: pesanan.status,
          waktu: new Date().toISOString()
        });
      }

      simpanSemuaPesanan(daftar);
      break;
    }

    // Total dihitung saat statistik dan tabel ditampilkan.
    renderDashboard();
    tutupModal();
  }

  // Klik pada overlay menutup modal, klik di dalam kotak tetap diteruskan.
  function saatOverlayDiklik(event) {
    if (event.target === event.currentTarget) tutupModal();
  }

  // Escape menutup dialog dan Tab berpindah di dalam dialog.
  function saatTombolKeyboard(event) {
    if (document.querySelector("#modalDetail").hidden) return;

    if (event.key === "Escape") {
      tutupModal();
    } else if (event.key === "Tab") {
      const awal = document.querySelector("#inputBerat");
      const akhir = document.querySelector("#btnTutupModal");

      if (event.shiftKey && document.activeElement === awal) {
        event.preventDefault();
        akhir.focus();
      } else if (!event.shiftKey && document.activeElement === akhir) {
        event.preventDefault();
        awal.focus();
      }
    }
  }

  // Bersihkan pesan kesalahan ketika pengguna mengubah isian.
  function saatInputAdmin(event) {
    hapusError(event.target);
  }

  // Hubungkan kontrol dan pulihkan sesi ketika halaman siap.
  function siapkanAdmin() {
    const login = document.querySelector("#formLogin");
    const formBerat = document.querySelector("#formBerat");
    aturBatasBerat(document.querySelector("#inputBerat"));

    login.addEventListener("submit", masukAdmin);
    login.addEventListener("input", saatInputAdmin);
    formBerat.addEventListener("submit", simpanDetail);
    formBerat.addEventListener("input", saatInputAdmin);
    document.querySelector("#btnKeluar").addEventListener("click", keluarAdmin);
    document.querySelector("#bodyPesanan").addEventListener("click", saatTabelDiklik);
    document.querySelector("#btnTutupModal").addEventListener("click", tutupModal);
    document.querySelector("#modalDetail").addEventListener("click", saatOverlayDiklik);
    document.addEventListener("keydown", saatTombolKeyboard);

    tampilkanAreaAdmin(sessionStorage.getItem(KUNCI_ADMIN) === "1");
  }

  function terapkanFilterTabel() {
    const badan = $("#bodyPesanan");
    const baris = badan.find("tr[data-status]");
    badan.find(".hasil-filter-kosong").remove();

    // Untuk daftar kosong, renderTabel sudah menampilkan "Belum ada pesanan".
    if (!baris.length) return;

    const kata = $("#cariPesanan").val().trim().toLowerCase();
    const status = $("#filterStatus").val();
    let jumlahCocok = 0;

    baris.each(function periksaBaris() {
      const cocok = this.dataset.teks.includes(kata) &&
        (status === "" || this.dataset.status === status);

      $(this).toggle(cocok);
      if (cocok) jumlahCocok++;
    });

    if (jumlahCocok === 0) {
      const kosong = document.createElement("tr");
      kosong.className = "hasil-filter-kosong";
      const sel = document.createElement("td");
      sel.colSpan = 8;
      sel.textContent = "Tidak ada pesanan yang cocok";
      kosong.append(sel);
      badan.append(kosong);
    }
  }

  $("#cariPesanan").on("input", terapkanFilterTabel);
  $("#filterStatus").on("change", terapkanFilterTabel);
  siapkanAdmin();
}

/* ==========================================================
   BAGIAN 8, PENGENDALI
   ========================================================== */
document.addEventListener("DOMContentLoaded", function () {
  // Pasang hamburger dan siapkan data demo sebelum membuka halaman.
  siapkanAntarmuka();

  switch (document.body.dataset.halaman) {
    case "beranda":
      initBeranda();
      break;
    case "pesan":
      initPesan();
      break;
    case "lacak":
      initLacak();
      break;
    case "admin":
      initAdmin();
      break;
  }
});