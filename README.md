# NB Coconut Charcoal Indonesia

Jalankan `npm run dev` atau `node app.js` dengan Node.js 24. Buka alamat Website atau Admin yang muncul di terminal dan biarkan terminal tetap terbuka selama memakai website.

- Publik: http://127.0.0.1:3000/en atau /id. Katalog, Tentang, Ekspor, dan Kontak punya URL masing-masing.
- Admin: http://127.0.0.1:3000/admin. Akun lokal awal `admin` dengan kata sandi `NBC2026!`.
- Buka Akun untuk mengganti username, menambah email login, atau mengganti kata sandi (minimal 8 karakter). Konfirmasi dengan kata sandi saat ini.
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

Buka tab Video dan unggah MP4 atau WebM maksimal 25 MiB. Bilah progres menampilkan transfer berkas, lalu pesan status menampilkan tahap penyimpanan. Pilih video dari editor Halaman atau Produk lalu klik Simpan & terbitkan. Untuk meninjau dulu, gunakan Simpan, buka Pratinjau EN/ID, lalu Publikasikan.

Di tab Foto, pilih JPEG, PNG, atau WebP. Pratinjau crop muncul setelah file dibaca. Pilih rasio, atur zoom dan posisi, lalu cek ukuran piksel. File baru dikirim saat tombol Unggah hasil crop ditekan.

Di editor Halaman atau Produk, gunakan Media tambahan untuk memasang beberapa foto atau video dari pustaka pada item yang sama. Lepas media dari editor sebelum menghapus file yang masih dipakai. Detail informasi produk wajib diisi dalam Bahasa Indonesia dan English.

Mode lokal menyimpan media di `.nb-uploads`. Konfigurasi Vercel dan Supabase menyimpan media di bucket private.

## Foto ilustrasi

- Asset/16.jpeg: [fauxels, Pexels](https://www.pexels.com/photo/people-taking-group-picture-3184398/).
- Asset/17.jpeg: [Yan Krukau, Pexels](https://www.pexels.com/photo/women-looking-at-the-papers-on-the-clipboard-7698810/).
- Asset/18.jpeg: [Andrea Piacquadio, Pexels](https://www.pexels.com/photo/modern-interior-of-spacious-empty-warehouse-3831826/).
- Asset/19.jpeg: [Glenn Langhorst, Pexels](https://www.pexels.com/photo/shipping-containers-at-a-cargo-port-9211513/).

Keempat foto di atas digunakan sebagai ilustrasi. Ganti dari editor Halaman atau Pengaturan bila aset resmi tersedia.

## Deployment Vercel + Supabase

- Project Supabase **RioCP**
- Akun Supabase **qalefootball@gmail.com**
- Project ref `jqkvovdztarpeyyiafpo`
- URL project `https://jqkvovdztarpeyyiafpo.supabase.co`
- Bucket private `nb-media` untuk foto dan video

Proyek ini menggunakan Vercel Function Node.js. Pilih Root Directory yang berisi `vercel.json` dan `package.json`, tanpa override Build Command atau Output Directory. Gunakan Node.js 24.x di dashboard.

1. Pasang variabel berikut di Vercel. Gunakan database dan bucket terpisah untuk Preview jika preview memerlukan admin aktif.

   | Variabel | Isi |
   | --- | --- |
   | `DATABASE_URL` | URL PostgreSQL **Transaction pooler** dari menu Connect di RioCP, dengan kata sandi database dan TLS |
   | `SUPABASE_URL` | URL project Supabase di atas |
   | `SUPABASE_SECRET_KEY` | Secret key project, khusus fungsi server |
   | `SUPABASE_STORAGE_BUCKET` | `nb-media` atau nama bucket private yang dipilih |
   | `NB_ADMIN_PASSWORD` | Kata sandi awal akun `admin` pada database kosong, minimal 8 karakter |

2. Untuk setup dari dashboard, buka SQL Editor di RioCP dan jalankan isi [sql/001-riocp.sql](sql/001-riocp.sql). Buat bucket private `nb-media` dari menu Storage dengan batas file minimal 25 MiB. Alternatifnya, dengan variabel Supabase yang sama di environment lokal atau `.env`, jalankan `npm run setup:supabase` untuk memeriksa database, membuat tabel CMS, dan menyiapkan bucket private sekaligus. Password yang pernah diubah di panel admin mengambil alih password awal.
3. Jika perlu membawa konten lokal, jalankan `npm run import:supabase` sebelum mengubah data dari admin production. Import hanya mengisi database kosong. Script membawa draf, publikasi, ajuan, dan hash kata sandi ke PostgreSQL serta menyalin foto dan video ke bucket.
4. Deploy, lalu cek `/id`, `/en`, dan `/admin`. Uji kirim ajuan, buat dan edit entri, preview, publish, unggah foto dan video, lalu putar dan geser posisi video. Periksa ulang setelah redeploy untuk memastikan data tetap ada.

Tabel `nb_*` dibuat saat koneksi pertama dengan RLS aktif. Konten dan sesi tersimpan di PostgreSQL. Browser membagi unggahan besar menjadi bagian 3 MiB, kemudian aplikasi memvalidasi file utuh dan menyimpannya di bucket. Setelah akses media diperiksa, foto dan video dilayani melalui URL Storage bertanda tangan. Media yang sudah berada di PostgreSQL tetap dapat dibaca melalui jalur lama. Gunakan bucket dan database terpisah untuk Preview dan Production.

Tanpa variabel PostgreSQL pada Vercel, halaman publik menampilkan konten awal untuk preview, dengan kontak WhatsApp dan pengecualian dari indeks pencarian. Admin, unggahan, dan formulir tersimpan memerlukan PostgreSQL. Mode lokal tetap memakai file lokal jika PostgreSQL tidak dikonfigurasi.
