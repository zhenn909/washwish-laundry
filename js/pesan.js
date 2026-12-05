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

document.addEventListener("DOMContentLoaded", siapkanPemesanan);