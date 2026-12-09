# NB Coconut Charcoal Indonesia

Jalankan `npm run dev` atau `node app.js` dengan Node.js 22 atau 24. Buka alamat Website atau Admin yang muncul di terminal dan biarkan terminal tetap terbuka selama memakai website.

- Publik: http://127.0.0.1:3000/en atau /id. Katalog, Tentang, Ekspor, dan Kontak punya URL masing-masing.
- Admin: http://127.0.0.1:3000/admin. Akun lokal awal `admin` dengan kata sandi `NBC2026!`.
- Buka Pengaturan akun di admin untuk mengganti kata sandi (minimal 8 karakter).
- Simpan draf, buka Preview EN/ID, gunakan navigasi untuk meninjau halaman lain, kemudian publikasikan.
- Alamat sales dan info awal perlu dibuat atau diverifikasi oleh pengelola domain.

## Rumahweb

Pada paket yang menyediakan Setup Node.js App, pilih Node.js 22 atau 24 jika tersedia, application root di luar folder publik, startup file `app.js`, dan mode Production dengan HTTPS. Atur `NODE_ENV=production` dan `NB_ADMIN_PASSWORD` awal minimal 8 karakter di environment aplikasi. Akun dummy berlaku untuk mode lokal. Password yang disimpan melalui admin menggantikan password awal.

Gunakan satu proses aplikasi dengan penyimpanan persisten. Cadangkan `.nb-content.json` (konten dan hash kata sandi) serta `.nb-uploads`. Konfigurasi panel perlu diuji pada paket yang dipilih.

Arah visual mengikuti [unslop oleh Damir Sokolovsky](https://github.com/heydamir/unslop).



## Video di admin

Buka tab Video, unggah MP4 atau WebM maksimal 25 MB, lalu pilih video pada editor Halaman atau Produk. Simpan draf, periksa Preview EN/ID, dan publikasikan. File video tersimpan di .nb-uploads bersama foto. Batas upload pada proxy atau paket hosting juga berlaku.

## Foto ilustrasi

- Asset/16.jpeg: [fauxels, Pexels](https://www.pexels.com/photo/people-taking-group-picture-3184398/).
- Asset/17.jpeg: [Yan Krukau, Pexels](https://www.pexels.com/photo/women-looking-at-the-papers-on-the-clipboard-7698810/).
- Asset/18.jpeg: [Andrea Piacquadio, Pexels](https://www.pexels.com/photo/modern-interior-of-spacious-empty-warehouse-3831826/).
- Asset/19.jpeg: [Glenn Langhorst, Pexels](https://www.pexels.com/photo/shipping-containers-at-a-cargo-port-9211513/).

Keempat foto di atas digunakan sebagai ilustrasi. Ganti dari editor Halaman atau Pengaturan bila aset resmi tersedia.
