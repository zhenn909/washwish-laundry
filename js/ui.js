// Format rupiah tanpa pecahan untuk seluruh halaman.
function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  }).format(angka);
}

// Tampilkan waktu riwayat menurut zona waktu perangkat pengguna.
function formatWaktu(isoString) {
  const waktu = new Date(isoString);
  if (!Number.isFinite(waktu.getTime())) return "Waktu tidak tersedia";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).format(waktu);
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

document.addEventListener("DOMContentLoaded", siapkanAntarmuka);