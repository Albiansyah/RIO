# NB Coconut Charcoal Indonesia

Jalankan `npm run dev` atau `node app.js` dengan Node.js 24. Buka alamat Website atau Admin yang muncul di terminal dan biarkan terminal tetap terbuka selama memakai website.

- Publik: http://127.0.0.1:3000/en atau /id. Katalog, Tentang, Ekspor, dan Kontak punya URL masing-masing.
- Admin: http://127.0.0.1:3000/admin. Akun lokal awal `admin` dengan kata sandi `NBC2026!`.
- Buka Pengaturan akun di admin untuk mengganti kata sandi (minimal 8 karakter).
- Simpan draf, buka Preview EN/ID, gunakan navigasi untuk meninjau halaman lain, kemudian publikasikan.
- Alamat sales dan info awal perlu dibuat atau diverifikasi oleh pengelola domain.

## Rumahweb

Pada paket yang menyediakan Setup Node.js App, pilih Node.js 24 jika tersedia, application root di luar folder publik, startup file `app.js`, dan mode Production dengan HTTPS. Atur `NODE_ENV=production` dan `NB_ADMIN_PASSWORD` awal minimal 8 karakter di environment aplikasi. Akun dummy berlaku untuk mode lokal. Password yang disimpan melalui admin menggantikan password awal.

Gunakan satu proses aplikasi dengan penyimpanan persisten. Cadangkan `.nb-content.json` (konten dan hash kata sandi) serta `.nb-uploads`. Konfigurasi panel perlu diuji pada paket yang dipilih.

## DomaiNesia Nimbus One

Nimbus One melayani hasil ekspor statis. Admin tetap berjalan di komputer operator dengan Node.js 24. Setelah mengedit konten, mengunggah media, dan menekan Publikasikan di admin lokal, jalankan `npm run export:nimbus`. Perintah ini membuat satu folder baru di `nimbus-dist` berisi halaman EN/ID dan media publik yang digunakan.

Unggah isi folder yang dilaporkan sebagai folder siap ke document root domain di cPanel (biasanya `public_html`). Di website publik, tombol Hubungi Tim Sales membuka WhatsApp. Login, editor, dan inbox tersedia di aplikasi lokal. Setiap pembaruan publik memerlukan ekspor dan unggahan ulang. Hapus media lama yang sudah tidak dipakai dari document root saat memperbarui publikasi.

Cadangkan `.nb-content.json` dan `.nb-uploads` di komputer operator. Folder hasil ekspor berisi berkas yang memang untuk pengunjung. Simpan kode aplikasi, file konfigurasi, dan cadangan di luar document root.

Arah visual mengikuti [unslop oleh Damir Sokolovsky](https://github.com/heydamir/unslop).



## Video di admin

Buka tab Video, unggah MP4 atau WebM maksimal 25 MB, lalu pilih video pada editor Halaman atau Produk. Simpan draf, periksa Preview EN/ID, dan publikasikan. File video tersimpan di .nb-uploads bersama foto. Batas upload pada proxy atau paket hosting juga berlaku.

## Foto ilustrasi

- Asset/16.jpeg: [fauxels, Pexels](https://www.pexels.com/photo/people-taking-group-picture-3184398/).
- Asset/17.jpeg: [Yan Krukau, Pexels](https://www.pexels.com/photo/women-looking-at-the-papers-on-the-clipboard-7698810/).
- Asset/18.jpeg: [Andrea Piacquadio, Pexels](https://www.pexels.com/photo/modern-interior-of-spacious-empty-warehouse-3831826/).
- Asset/19.jpeg: [Glenn Langhorst, Pexels](https://www.pexels.com/photo/shipping-containers-at-a-cargo-port-9211513/).

Keempat foto di atas digunakan sebagai ilustrasi. Ganti dari editor Halaman atau Pengaturan bila aset resmi tersedia.

## Deployment Vercel

Proyek ini menggunakan Vercel Function Node.js. Pilih Root Directory yang berisi `vercel.json` dan `package.json`, tanpa override Build Command atau Output Directory. Gunakan Node.js 24.x di dashboard.

1. Tautkan PostgreSQL (misalnya Neon dari Marketplace) dan atur `DATABASE_URL` atau `POSTGRES_URL` menggunakan koneksi pooled dengan TLS. Gunakan database terpisah untuk Preview dan Production.
2. Atur `NB_ADMIN_PASSWORD` melalui Environment Variables. Pada database baru, ini menjadi kata sandi awal akun `admin` (minimal 8 karakter). Gunakan kata sandi unik. Password yang sudah disimpan dari panel admin mengambil alih nilai awal.
3. Jika perlu membawa konten lokal yang sudah ada, jalankan `node scripts/import-local.mjs --apply` dengan URL database tujuan tersedia di environment lokal. Jalankan sebelum mengubah data dari admin production. Import hanya berjalan untuk database kosong dan membawa isi CMS, termasuk ajuan, hash kata sandi, dan file yang dirujuk. Jangan commit file data atau secret.
4. Deploy, lalu cek `/`, `/id`, `/en`, dan `/admin`. Uji kirim ajuan, simpan/publish draf, dan unggah serta putar video. Periksa ulang setelah redeploy untuk memastikan data tetap ada.

Tabel `nb_*` dibuat saat koneksi pertama. Konten, sesi, dan media tersimpan di PostgreSQL. Browser membagi unggahan besar menjadi bagian 3 MiB. Video dapat dilayani dengan HTTP Range. Jangan gunakan database produksi sebagai database preview. Simpan cadangan database sesuai kebijakan proyek.

Tanpa variabel PostgreSQL pada Vercel, halaman publik menampilkan konten awal untuk preview, dengan kontak WhatsApp dan pengecualian dari indeks pencarian. Admin, unggahan, dan formulir tersimpan memerlukan PostgreSQL. Mode lokal tetap memakai file lokal jika PostgreSQL tidak dikonfigurasi.
