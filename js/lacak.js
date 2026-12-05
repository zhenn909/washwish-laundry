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

  const berat = biaya.berat.toLocaleString("id-ID");
  salinan.querySelector('[data-field="berat"]').textContent = estimasi ? "estimasi " + berat : berat;

  const total = formatRupiah(biaya.total);
  salinan.querySelector('[data-field="total"]').textContent = estimasi ? total + " (estimasi)" : total;

  salinan.querySelector('[data-field="status"]').replaceWith(buatBadgeStatus(pesanan.status));
  isiTimeline(salinan.querySelector(".timeline"), pesanan);
  document.querySelector("#hasilLacak").replaceChildren(salinan);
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
  }

  if (typeof window.animasiHasil === "function") window.animasiHasil();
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

document.addEventListener("DOMContentLoaded", siapkanPelacakan);