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

// Siapkan kartu dan estimator; listener FAQ berada di jquery-fitur.js.
function siapkanBeranda() {
  tampilkanKartuLayanan();
  isiPilihanLayanan(document.querySelector("#estLayanan"));
  aturBatasBerat(document.querySelector("#estBerat"));

  const form = document.querySelector("#formEstimator");
  form.noValidate = true;
  form.addEventListener("submit", hitungEstimator);
  form.addEventListener("input", bersihkanEstimator);
}

document.addEventListener("DOMContentLoaded", siapkanBeranda);