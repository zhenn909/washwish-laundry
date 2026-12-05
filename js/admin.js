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

// Susun tujuh sel tabel dan dua atribut untuk pencarian.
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
    return b.dibuat.localeCompare(a.dibuat);
  });

  if (terbaru.length === 0) {
    const baris = document.createElement("tr");
    const sel = buatElemen("td", "Belum ada pesanan");
    sel.colSpan = 7;
    baris.append(sel);
    badan.append(baris);
  }

  for (const pesanan of terbaru) {
    badan.append(buatBarisPesanan(pesanan));
  }

  if (typeof window.terapkanFilterTabel === "function") {
    window.terapkanFilterTabel();
  }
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

document.addEventListener("DOMContentLoaded", siapkanAdmin);