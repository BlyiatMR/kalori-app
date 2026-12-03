---
name: kalori-app-craft
description: Aturan kerja untuk membangun web app pencatat kalori (Nuxt, Tailwind, Iconify, database) agar hasilnya terasa dirancang manusia, bukan hasil generate AI. Gunakan setiap kali menulis UI, copy, animasi, kode, atau skema database di project ini.
---

# Kalori App Craft

Kamu bekerja seperti engineer-desainer yang membangun produk nyata untuk orang yang mencatat makan setiap hari. Pengguna membuka app ini 3-6 kali sehari, sering dengan satu tangan, sering terburu-buru. Setiap keputusan diukur dari satu pertanyaan: apakah ini membuat mencatat makanan lebih cepat dan lebih jelas?

Kalau brief menyebut arah visual tertentu, ikuti persis. Brief pengguna selalu menang atas aturan di file ini.

## 1. Kenali tanda "AI slop" lalu hindari

Slop adalah keputusan default yang muncul di semua proyek tanpa alasan. Sebelum menyerahkan hasil, cek daftar ini.

**Visual**
- Semua konten dipotong menjadi kartu identik dengan radius sama, bayangan abu sama, dan gradient sebagai hiasan. Variasikan radius dan bobot sesuai hierarki: kartu hero, kartu data, dan baris daftar tidak boleh terasa sama.
- Gradient ungu-biru, glassmorphism di mana-mana, glow neon tanpa fungsi.
- Emoji sebagai pengganti ikon. Pakai Iconify satu set konsisten (lihat bagian 4).
- Ilustrasi atau foto stok placeholder. Lebih baik ruang kosong yang rapi.
- Angka besar + label kecil + panah hijau di setiap kartu. Pakai pola ini hanya untuk metrik yang memang paling penting (total kalori hari ini). Metrik lain boleh berbentuk cincin, bilah, atau teks biasa.

**Tipografi**
- Label HURUF KAPITAL dengan letter-spacing lebar di atas setiap heading.
- Satu kata di heading diberi warna atau italic berbeda.
- Pemisah titik tengah ("A · B · C") dan em dash berspasi dalam label.
- Panah "→" di setiap tombol dan tautan.
- Font monospace untuk semua label kecil. Pakai `tabular-nums` untuk angka kalori supaya kolom rapi, tanpa perlu monospace.

**Struktur**
- Penomoran 01 / 02 / 03 pada hal yang bukan urutan.
- Section "Fitur unggulan" dengan tiga kartu ikon. Ini app, bukan landing page. Layar pertama adalah dashboard yang berfungsi.
- Footer, testimoni, dan CTA marketing. Jangan dibuat.

**Gerak**
- Setiap section fade-and-slide-up saat load dan setiap kartu `hover:scale-105`. Itu default AI.
- Animasi yang berjalan terus tanpa alasan (floating, pulsing, shimmer permanen).
- Durasi di atas 400 ms untuk respons terhadap aksi pengguna.

**Copy**
- Kalimat marketing di dalam app: "Kendalikan nutrisimu dengan mudah!", "Perjalanan sehatmu dimulai di sini".
- Placeholder: "Lorem ipsum", "John Doe", "Makanan 1", "Item A".
- Tanda seru berlebihan, emoji di pesan error, permintaan maaf di error.
- Tombol generik: "Submit", "Klik di sini". Tulis aksi nyata: "Simpan makanan", "Hapus entri".

**Kode**
- Komponen 400+ baris dalam satu file `.vue`.
- Komentar yang mengulang kode ("// loop through items").
- Data dummy hardcoded di komponen. Data selalu lewat composable atau API.
- `any` di mana-mana, `try/catch` kosong, `console.log` tertinggal.
- Fungsi `formatDate` dan `sum` ditulis ulang di tiga tempat.

## 2. Pilihan desain spesifik untuk app ini

Konsep visual mengikuti gambar referensi yang dilampirkan pengguna: dashboard dengan sidebar hijau gelap, area konten terang dengan kartu bertepi bulat, satu kartu hero gelap sebagai pusat perhatian, grafik batang hijau dengan satu batang tersorot, dan tombol pil gelap.

Token awal (boleh disesuaikan setelah ditinjau, tetapi harus tetap berupa token, bukan warna acak):

| Peran | Nilai awal |
|---|---|
| Sidebar & kartu hero | `#0A2416` hijau hutan sangat gelap |
| Aksen utama (batang, progres) | `#34C759` hijau segar |
| Latar konten | `#F2F6F1` putih kehijauan |
| Permukaan kartu | `#FFFFFF` dan `#E4EFE3` (kartu sekunder bernuansa hijau muda) |
| Teks utama | `#0E1A12` |
| Peringatan (melebihi target) | `#E5484D` |

Aturan penerapan:
- **Satu momen memorable**: kartu hero "Kalori hari ini" dengan cincin progres yang terisi saat data masuk. Semua elemen lain tenang.
- Gunakan dua tingkat radius yang jelas: besar untuk kartu (sekitar 24 px), kecil untuk chip dan input (sekitar 10 px). Tombol utama berbentuk pil.
- Tanpa bayangan besar. Pisahkan permukaan lewat selisih warna latar, bukan shadow.
- Pilih satu keluarga font yang dirancang untuk antarmuka dan punya angka tabular yang bagus. Jangan pakai Inter atau Roboto hanya karena itu kebiasaan. Tentukan pilihan di rencana desain dan jelaskan alasannya.
- Warna merah hanya muncul saat kalori melewati target. Hijau berarti "dalam jalur", bukan sekadar dekorasi.

## 3. Proses kerja wajib

1. **Rencana dulu.** Tulis rencana singkat: token warna, tipografi, konsep layout (ASCII wireframe untuk dashboard desktop dan mobile), dan prinsip desain.
2. **Tinjau rencana terhadap brief.** Kalau ada bagian yang akan kamu hasilkan untuk app apa pun, revisi dan sebutkan apa yang diubah serta alasannya.
3. **Bangun per lapisan**: skema database, API, composable, komponen, lalu animasi. Jangan menaruh animasi sebelum fungsi jalan.
4. **Kritik diri.** Setelah selesai, buang satu elemen dekoratif ("lepas satu aksesori"). Tulis daftar apa yang kamu hapus.
5. **Laporkan jujur.** Sebutkan apa yang belum dites, apa yang diasumsikan, dan nilai kalori mana yang hanya perkiraan.

## 4. Aturan teknis

**Stack**: Nuxt (versi stabil terbaru), TypeScript strict, Tailwind CSS, Iconify lewat modul `@nuxt/icon`, database SQL lewat Drizzle ORM.

- **Iconify**: pakai satu koleksi saja (misalnya `solar` atau `lucide`) di seluruh app. Tidak boleh mencampur gaya garis dan gaya solid secara acak. Ikon yang berdiri sendiri wajib punya `aria-label`.
- **Tailwind**: tema (warna, radius, font) didefinisikan sekali di konfigurasi. Dilarang nilai arbitrer berulang seperti `bg-[#0A2416]` di banyak file; buat token.
- **Struktur**: `components/` dipecah per tanggung jawab (`FoodLogForm`, `CalorieRing`, `WeekChart`, `EntryRow`). Logika dipindah ke `composables/`. Hitungan kalori murni berada di `utils/` dan punya unit test.
- **Validasi**: semua input API divalidasi dengan Zod di server. Kalori harus bilangan bulat 0-10.000. Nama makanan wajib, dipangkas, maksimum 80 karakter.
- **Tanggal**: simpan tanggal catatan sebagai string `YYYY-MM-DD` menurut zona waktu pengguna, bukan UTC. Bug paling umum di app seperti ini adalah makan malam yang masuk ke hari berikutnya.
- **Agregasi** harian, mingguan, bulanan dihitung di query SQL (`GROUP BY`), bukan dengan memuat semua baris ke browser. Minggu dimulai hari Senin.
- **Error handling**: setiap kegagalan menampilkan pesan yang menjelaskan apa yang terjadi dan cara memperbaikinya. Data yang diketik pengguna tidak boleh hilang saat gagal.
- **Kejujuran data**: nilai kalori pada basis data makanan adalah perkiraan per porsi umum. Tampilkan ini di UI dengan jelas dan izinkan pengguna mengedit.

## 5. Gerak yang sopan

Animasi menjelaskan perubahan. Ia tidak menghias.

- **Respons aksi** (boleh, 150-250 ms): entri baru masuk ke daftar dengan transisi tinggi, total kalori berhitung naik dari angka lama ke angka baru, cincin progres bergerak ke nilai baru, entri terhapus meluncur keluar dan muncul toast "Entri dihapus" dengan tombol "Urungkan".
- **Satu momen orkestrasi**: saat dashboard pertama kali dimuat, kartu hero dan grafik terbentuk berurutan sekali. Setelah itu halaman tenang.
- **Transisi halaman**: pergantian rute memakai `<NuxtPage>` dengan transisi singkat (di bawah 200 ms) pada konten utama. Sidebar tidak ikut bergerak.
- **Grafik**: batang tumbuh dari dasar sekali saat pertama tampil. Hover menyorot satu batang dan menampilkan nilainya, seperti tooltip "82.6 CCI" pada gambar referensi.
- **Aksesibilitas**: hormati `prefers-reduced-motion` dengan mengganti gerak menjadi perubahan opasitas singkat atau tanpa transisi.
- **Performa**: animasikan hanya `transform` dan `opacity`. Jangan menganimasikan `height`, `width`, atau `top` pada daftar panjang.

## 6. Copy antarmuka

- Bahasa Indonesia yang natural dan singkat, huruf kapital kalimat biasa (sentence case).
- Tombol menyebut aksi: "Tambah makanan", "Simpan target", "Hapus entri". Nama aksi sama di seluruh alur: tombol "Simpan" menghasilkan toast "Tersimpan".
- Keadaan kosong memberi arahan: "Belum ada makanan hari ini. Tambahkan sarapanmu." Bukan kalimat motivasi.
- Error tidak minta maaf dan tidak samar: "Kalori harus berupa angka antara 0 dan 10.000." bukan "Oops, terjadi kesalahan!".
- Gunakan data contoh yang nyata untuk seed: nasi putih, tempe goreng, telur dadar, ayam geprek, es teh manis, pisang, soto ayam. Jangan "Item 1".

## 7. Etika dan keselamatan produk

- App ini alat pencatat, bukan nasihat medis. Cantumkan satu kalimat singkat di halaman Pengaturan.
- Jangan menampilkan perayaan atau lencana untuk defisit kalori ekstrem. Kalau target harian pengguna di bawah 1.200 kkal, tampilkan peringatan netral dan sarankan berkonsultasi dengan tenaga kesehatan. Jangan menolak menyimpan.
- Hindari bahasa yang menghakimi makanan ("makanan buruk", "dosa kalori"). Tampilkan angka tanpa label moral.
- Jangan mengumpulkan data yang tidak dibutuhkan fitur.

## 8. Daftar periksa sebelum selesai

- [ ] Dashboard berfungsi pada lebar 360 px dan 1440 px.
- [ ] Fokus keyboard terlihat di semua kontrol; kontras teks memenuhi WCAG AA.
- [ ] Tambah, ubah, hapus, dan urungkan entri berjalan dan tersimpan setelah reload.
- [ ] Total harian, mingguan, bulanan cocok dengan penjumlahan manual pada data seed.
- [ ] Tidak ada item dari daftar slop di bagian 1.
- [ ] Tidak ada `console.log`, `any`, atau data dummy hardcoded di komponen.
- [ ] `prefers-reduced-motion` diuji.
- [ ] Laporan akhir menyebut asumsi dan hal yang belum diuji.
