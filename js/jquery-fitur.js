$(document).ready(function siapkanFitur() {
  // Fitur 1: satu jawaban FAQ dapat terbuka pada satu waktu.
  $(".faq-tanya").on("click", function ubahFaq() {
    const tombol = $(this);
    const item = tombol.closest(".faq-item");
    const lainnya = $(".faq-item").not(item);
    const akanTerbuka = !item.hasClass("buka");
    const durasi = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 250;

    lainnya.removeClass("buka");
    lainnya.find(".faq-tanya").attr("aria-expanded", "false");
    lainnya.find(".faq-jawab").stop(true, true).slideUp(durasi);

    item.toggleClass("buka", akanTerbuka);
    tombol.attr("aria-expanded", String(akanTerbuka));
    tombol.next(".faq-jawab").stop(true, true).slideToggle(durasi);
  });

  // Fitur 2: cari nama atau kode, lalu cocokkan status pada baris yang sama.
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
      sel.colSpan = 7;
      sel.textContent = "Tidak ada pesanan yang cocok";
      kosong.append(sel);
      badan.append(kosong);
    }
  }

  if ($("#bodyPesanan").length) {
    window.terapkanFilterTabel = terapkanFilterTabel;
    $("#cariPesanan").on("input", terapkanFilterTabel);
    $("#filterStatus").on("change", terapkanFilterTabel);
    terapkanFilterTabel();
  }

  // Fitur 3: animasikan hasil pencarian manual maupun hasil dari tautan.
  if ($("#hasilLacak").length) {
    window.animasiHasil = function animasiHasil() {
      const durasi = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300;
      $("#hasilLacak").stop(true, true).hide().fadeIn(durasi);
    };

    // Pencarian dari URL bisa selesai lebih dulu daripada callback ready.
    if ($("#hasilLacak").contents().length) window.animasiHasil();
  }

  // Fitur 4: kartu layanan memakai :hover dan :focus-within di CSS.
});