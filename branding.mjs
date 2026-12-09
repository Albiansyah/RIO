import { esc } from './html.mjs';

export function brandContent(branding) {
  return branding?.logo ?
    '<img class="site-logo" src="/photo/' + encodeURIComponent(branding.logo) + '" alt="" decoding="async">' :
    '<span class="brand-mark" aria-hidden="true">NB</span><span>Coconut Charcoal<br>Indonesia</span>';
}

export function favicon(branding) {
  if (!branding?.icon) return '';
  return '<link rel="icon" href="/photo/' + encodeURIComponent(branding.icon) + '">';
}

export function brandingEditor(branding) {
  const categories = [
    ['logo', 'Logo header', 'Gunakan gambar horizontal dengan latar transparan agar terbaca di header gelap.'],
    ['icon', 'Ikon tab browser', 'Gunakan gambar persegi. PNG 32 × 32 atau 64 × 64 piksel disarankan.']
  ];
  return categories.map(([key, label, help]) => '<section class="branding-panel"><div class="branding-description"><h3>' + label + '</h3><p>' + help +
    '</p><div class="branding-preview">' + (branding[key] ?
      '<img src="/photo/' + encodeURIComponent(branding[key]) + '" alt="' + label + ' pada draf">' :
      '<span>' + (key === 'logo' ? 'Wordmark NB bawaan' : 'Belum ada ikon kustom') + '</span>') + '</div></div>' +
    '<div class="branding-edit"><form class="editor branding-upload" data-brand-upload="' + key +
    '"><label>Pilih ' + label.toLowerCase() + '<input type="file" name="image" required accept="image/png,image/jpeg,image/webp"></label>' +
    '<button>Unggah ke draf</button><p role="status"></p></form>' +
    (branding[key] ? '<form method="post"><button class="button outline" name="action" value="reset-' + key + '">Pakai bawaan</button></form>' : '') +
    '</div></section>').join('') + '<p>Publikasikan draf untuk menerapkan identitas di semua halaman.</p>';
}

export function dashboard(data, draftStatus) {
  const tiles = [
    ['inbox', 'Kotak Masuk', data.inquiries.filter(item => !item.read).length, 'ajuan belum dibaca'],
    ['sections', 'Halaman', data.sections.filter(item => item.enabled).length, 'bagian aktif'],
    ['products', 'Produk', data.products.filter(item => item.enabled).length, 'produk aktif'],
    ['articles', 'Artikel', data.articles.filter(item => item.enabled).length, 'artikel aktif'],
    ['branding', 'Identitas web', Number(Boolean(data.branding.logo)) + Number(Boolean(data.branding.icon)), 'aset identitas di draf'],
    ['photos', 'Foto', data.photos.length, 'foto di pustaka'],
    ['videos', 'Video', data.videos.length, 'video di pustaka'],
    ['features', 'Pengaturan', null, 'Email, peta, shipping, sosial, dan carousel']
  ];
  const date = data.publishedAt ? new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta'
  }).format(new Date(data.publishedAt)) + ' WIB' : '';
  return '<div class="dashboard-status"><div><h3>Status website</h3><p>' + esc(draftStatus) +
    (date ? ' · Publikasi terakhir ' + esc(date) : '') + '</p></div>' +
    '<a class="button outline" href="/id">Lihat website</a></div>' +
    '<div class="dashboard-grid">' + tiles.map(([key, name, count, description]) =>
      '<a class="dashboard-tile" href="/admin?tab=' + key + '"><h3>' + name + '</h3>' +
      (count === null ? '' : '<strong>' + count + '</strong>') + '<p>' + description + '</p></a>').join('') + '</div>';
}


