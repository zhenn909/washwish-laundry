# WashWish U Were Here!

Proyek UAS Pemrograman Web 1 untuk pemesanan, pelacakan, dan pengelolaan laundry kiloan. Jalankan melalui server statis, misalnya Live Server di VS Code, lalu buka `index.html`. Pesanan disimpan di localStorage browser dan sesi admin di sessionStorage. PIN demo adalah `2026`.

## Tujuh fitur utama

1. Pemesanan layanan
2. Perhitungan biaya otomatis
3. Pencatatan berat cucian
4. Pemantauan status pengerjaan
5. Pelacakan pesanan oleh pelanggan
6. Dashboard admin
7. Pilihan metode pembayaran dan status pembayaran

Katalog layanan dan estimator biaya di beranda merupakan fitur pendukung.

## Struktur

    washwish-laundry/
    ├── index.html
    ├── pesan.html
    ├── lacak.html
    ├── admin.html
    ├── style.css
    ├── script.js
    ├── README.md
    └── img/
        ├── favicon.svg
        ├── hero.jpg
        ├── layanan-reguler.jpg
        ├── layanan-lipat.jpg
        ├── layanan-setrika.jpg
        └── layanan-express.jpg

## Pemetaan syarat UAS

| Syarat | File | Contoh dalam kode |
|---|---|---|
| Function | script.js | `hitungBiaya()` menghitung rincian biaya. |
| Selection | script.js | `hitungBiaya()` memeriksa layanan, antar-jemput, dan batas diskon. |
| Looping | script.js | `tampilkanKartuLayanan()` mengulang entri katalog. |
| Object | script.js | `LAYANAN` menyimpan tarif dan rincian setiap layanan. |
| DOM | script.js | `tampilkanPesanan()` mengisi salinan templat hasil. |
| EventListener | script.js | `siapkanPemesanan()` memasang listener input, change, dan submit. |
| jQuery | script.js | `terapkanFilterTabel()` menangani pencarian dan filter status admin. `animasiHasil()` menjalankan fadeIn pada hasil pelacakan. |
| Validasi form | script.js | `validasiPesanan()` memeriksa kolom dan menampilkan kesalahan. |
| LocalStorage | script.js | `ambilSemuaPesanan()` dan `simpanSemuaPesanan()` membaca serta menyimpan daftar. |
| Looping dan object | script.js | `isiMetodeBayar()` mengulang katalog metode. `gambarQrSimulasi()` menggambar pola 21 × 21 dengan dua perulangan. |
| Selection pembayaran | script.js | `aturCod()` mengikuti pilihan antar-jemput. `simpanDetail()` memeriksa berat untuk Lunas dan pembayaran untuk Selesai. |

## Pembayaran

QRIS hanya simulasi. Pola muncul setelah berat aktual dicatat dan selama pesanan belum lunas. Pembayaran dikonfirmasi oleh admin. Pendapatan dihitung dari pesanan lunas. Pesanan versi ini memakai kunci localStorage `washwish_pesanan_v2`.

## Waktu pesanan

Kolom Waktu Pesan di admin dan baris Dipesan pada di detail admin serta hasil pelacakan membaca `pesanan.dibuat`. Fungsi `formatWaktu()` menampilkan WIB. Tanggal penjemputan tetap berasal dari `pesanan.tanggal`.