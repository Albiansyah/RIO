import { esc, format, image, button } from './html.mjs';
import { videoPlayer } from './video.mjs';
import { extraMedia } from './item-media.mjs';

export const companyPages = {
  team: ['Team', 'Tim'],
  'what-we-do': ['What we do', 'Apa yang kami lakukan'],
  legal: ['Legal & certificates', 'Legalitas & sertifikat'],
  factory: ['Factory', 'Pabrik']
};
export const editablePages = {
  about: 'Profil perusahaan', team: 'Tim', 'what-we-do': 'What We Do',
  legal: 'Legal & Certificate', factory: 'Factory', export: 'Ekspor',
  faq: 'FAQ Beranda', why: 'Why Choose Us'
};
const shapes = {
  '1.jpeg': ['cube', 'Cube', 'Kubus'],
  '2.jpeg': ['pillow', 'Pillow', 'Bantal'],
  '3.jpeg': ['hollow', 'Hollow bar', 'Batang berlubang'],
  '5.jpeg': ['cylinder', 'Cylinder', 'Silinder']
};
const pair = (en, id) => ({ en, id });
const bilingualKeys = { specs: 'Spesifikasi', size: 'Shape & Size', packaging: 'Opsi kemasan', info: 'Detail informasi' };
const examples = [
  ['team', 'Meet the team', 'Tim kami',
    'The sales contact handles first inquiries and gathers information about the shape, volume and delivery destination. Product and logistics discussions follow as needed for each order.',
    'Kontak sales menangani pertanyaan awal dan menghimpun informasi tentang bentuk, volume, serta tujuan pengiriman. Pembahasan produk dan logistik dilanjutkan sesuai kebutuhan tiap pesanan.'],
  ['what-we-do', 'From product inquiry to export discussion', 'Dari pemilihan produk hingga pembahasan ekspor',
    'Explore the catalog, share your required shape and dimensions, and discuss the available specifications and packaging. For an export inquiry, include the estimated volume and destination port.',
    'Lihat katalog, sampaikan bentuk dan dimensi yang dibutuhkan, lalu diskusikan spesifikasi dan kemasan yang tersedia. Untuk inquiry ekspor, sertakan perkiraan volume dan pelabuhan tujuan.'],
  ['legal', 'Legal documents and certificates', 'Dokumen legal dan sertifikat',
    'Ask the sales team which company documents, certificates and product test results can be shared for your order. Documents will be listed here once confirmed.',
    'Tanyakan kepada sales dokumen perusahaan, sertifikat, dan hasil uji produk yang dapat dibagikan untuk pesanan Anda. Dokumen akan ditampilkan di sini setelah dikonfirmasi.'],
  ['factory', 'Production and facility information', 'Informasi fasilitas dan produksi',
    'Contact sales to confirm facility information, production arrangements and whether a visit can be scheduled. Verified facility photos can be added here.',
    'Hubungi sales untuk mengonfirmasi informasi fasilitas, pengaturan produksi, dan kemungkinan menjadwalkan kunjungan. Foto fasilitas yang sudah diverifikasi dapat ditambahkan di sini.'],
  ['why', 'Compare shapes before asking for a quote', 'Bandingkan bentuk sebelum meminta penawaran',
    'See each profile, then ask about dimensions and specifications for the intended application.',
    'Lihat setiap profil briket, lalu tanyakan dimensi dan spesifikasi sesuai kebutuhan.'],
  ['why', 'Discuss packaging early', 'Bahas kebutuhan kemasan sejak awal',
    'Send the desired pack weight, carton configuration and any branding requirements.',
    'Sampaikan berat per kemasan, susunan karton, dan kebutuhan merek.'],
  ['why', 'Give sales the right export details', 'Siapkan detail ekspor yang dibutuhkan',
    'Include estimated quantity and destination so sales can discuss the appropriate shipping terms.',
    'Sertakan jumlah perkiraan dan tujuan agar sales dapat membahas ketentuan pengiriman yang sesuai.']
];

export const illustrativePhotos = {
  '16.jpeg': ['Illustration: office team', 'Ilustrasi: tim di kantor'],
  '17.jpeg': ['Illustration: document review', 'Ilustrasi: peninjauan dokumen'],
  '18.jpeg': ['Illustration: industrial facility', 'Ilustrasi: fasilitas industri'],
  '19.jpeg': ['Illustration: cargo port', 'Ilustrasi: pelabuhan kargo']
};

export function addCatalogIllustrations(site) {
  if (site.catalogMediaRevision === 1) return;
  const defaults = { 'company-team-0': '16.jpeg', 'company-what-we-do-1': '11.jpeg',
    'company-legal-2': '17.jpeg', 'company-factory-3': '18.jpeg' };
  for (const item of site.sections) {
    if (defaults[item.id] && !item.image) item.image = defaults[item.id];
  }
  if (site.photos) site.photos = [...new Set([...site.photos, ...Object.keys(illustrativePhotos)])];
  site.catalogMediaRevision = 1;
}


export function normalizeProductIds(site) {
  const ids = new Set(site.products.map(item => item.id).filter(Boolean));
  site.products.forEach((item, index) => {
    if (item.id) return;
    const preferred = shapes[item.image]?.[0] ?? 'product-' + (index + 1);
    let id = preferred;
    for (let suffix = 2; ids.has(id); suffix++) id = preferred + '-' + suffix;
    item.id = id;
    ids.add(id);
  });
}

export function extendCatalog(data) {
  if (data.catalogRevision === 1) return;
  examples.forEach(([page, en, id, bodyEn, bodyId], index) => {
    const key = 'company-' + page + '-' + index;
    if (!data.sections.some(item => item.id === key || (page !== 'why' && item.page === page))) {
      data.sections.push({ id: key, type: 'content', page, enabled: true, image: '', layout: 'stack',
        title: pair(en, id), body: pair(bodyEn, bodyId) });
    }
  });
  for (const item of data.products) {
    const shape = shapes[item.image];
    if (!shape || item.details) continue;
    item.details = {
      specs: pair('Target dimensions | Confirm when requesting a quote\nLab data | Ask about an available report',
        'Dimensi target | Konfirmasi saat meminta penawaran\nData uji | Tanyakan ketersediaan laporan'),
      size: pair(shape[1] + ' profile. Share the measurements you need when ordering.',
        'Profil ' + shape[2].toLowerCase() + '. Sertakan ukuran yang dibutuhkan saat meminta penawaran.'),
      packaging: pair('Share pack weight, carton requirements and any label or branding needs for confirmation.',
        'Sampaikan berat per kemasan, kebutuhan karton, dan ketentuan label atau merek untuk dikonfirmasi.'),
      info: pair('Application | Confirm against your intended use\nMinimum order | Ask sales\nAvailability | Confirm for your order',
        'Penggunaan | Konfirmasi sesuai kebutuhan\nMinimum order | Tanyakan ke sales\nKetersediaan | Konfirmasi untuk pesanan Anda'),
      labPhoto: '', packagePhoto: ''
    };
  }
  data.catalogRevision = 1;
}

export function photoField(photos, key, label, current) {
  return '<label>' + label + '<select name="' + key + '"><option value="">Tanpa foto</option>' +
    photos.map(photo => '<option value="' + esc(photo) + '"' + (photo === current ? ' selected' : '') +
      '>' + esc(photo) + '</option>').join('') + '</select></label>';
}

export function productFields(item, photos) {
  const details = item.details ?? {};
  return '<fieldset><legend>Detail produk</legend><p>Untuk tabel, gunakan satu baris per informasi dengan format Label | Nilai.</p><div class="edit-grid">' +
    Object.entries(bilingualKeys).map(([key, label]) => ['id', 'en'].map(lang =>
      '<label>' + label + ' ' + lang.toUpperCase() + (key === 'info' ? ' (wajib)' : '') +
      '<textarea rows="3" name="' + key + '_' + lang + '"' + (key === 'info' ? ' required' : '') + '>' +
      esc(details[key]?.[lang]) + '</textarea></label>').join('')).join('') +
    photoField(photos, 'labPhoto', 'Foto hasil lab', details.labPhoto) +
    photoField(photos, 'packagePhoto', 'Foto opsi kemasan', details.packagePhoto) + '</div></fieldset>';
}

export function readProductFields(form, photos) {
  const result = Object.fromEntries(Object.keys(bilingualKeys).map(key =>
    [key, pair(form.get(key + '_en') ?? '', form.get(key + '_id') ?? '')]));
  for (const key of ['labPhoto', 'packagePhoto']) result[key] = photos.includes(form.get(key)) ? form.get(key) : '';
  return result;
}

function table(value) {
  const rows = value.split(/\r?\n/).filter(line => line.trim());
  if (!rows.length) return '';
  return '<table class="product-table"><tbody>' + rows.map(line => {
    const split = line.indexOf('|');
    return split < 0 ? '<tr><td colspan="2">' + esc(line.trim()) + '</td></tr>' :
      '<tr><th scope="row">' + esc(line.slice(0, split).trim()) + '</th><td>' + esc(line.slice(split + 1).trim()) + '</td></tr>';
  }).join('') + '</tbody></table>';
}

export function productPage(item, lang, prefix, quote) {
  const t = (en, id) => lang === 'id' ? id : en;
  const title = item.title[lang];
  const details = item.details ?? {};
  const panel = (heading, content) => '<section class="product-panel">' + format('h2', heading) + content + '</section>';
  const text = key => details[key]?.[lang] ?? '';
  const pending = format('p', t('Ask sales for the details available for this product.', 'Tanyakan detail yang tersedia untuk produk ini kepada sales.'));
  const photo = (file, alt) => file ? '<a class="product-detail-photo" href="/photo/' +
    encodeURIComponent(file) + '" aria-label="' + esc(alt) + '">' + image(file, alt) + '</a>' : '';
  return '<article class="wrap section product-detail"><a class="back-link" href="' + prefix + '/products">' +
    t('Back to products', 'Kembali ke produk') + '</a><div class="product-intro">' +
    '<div class="copy-block">' + format('h1', title) + format('p', item.body[lang]) +
    button(quote, t('Ask about this product', 'Tanya produk ini')) + '</div>' +
    (item.video ? videoPlayer(item.video, title, item.image) : item.image ? '<div class="product-photo">' +
      image(item.image, title, true) + '</div>' : '') + '</div><div class="product-detail-grid">' +
    panel(t('Specifications', 'Spesifikasi'), table(text('specs')) || pending) +
    panel(t('Shape & size', 'Bentuk & ukuran'), text('size') ? format('p', text('size')) : pending) +
    panel(t('Packaging options', 'Opsi kemasan'), (text('packaging') ? format('p', text('packaging')) : pending) +
      photo(details.packagePhoto, t('Packaging photo', 'Foto kemasan'))) +
    panel(t('Lab results', 'Hasil uji lab'), photo(details.labPhoto, t('Open lab report photo', 'Buka foto hasil uji lab')) ||
      format('p', t('A report has not been posted. Ask sales about available test documents.',
        'Laporan belum ditampilkan. Tanyakan ketersediaan dokumen uji kepada sales.'))) +
    panel(t('Detailed information', 'Informasi detail'), table(text('info')) || pending) +
    '</div>' + extraMedia(item, title) + '</article>';
}

export function shippingPartners(settings, lang) {
  const t = (en, id) => lang === 'id' ? id : en;
  const partners = (settings.partners ?? []).filter(item => item.name && item.logo);
  const carriers = partners.length ? partners : [
    { name: 'Maersk', asset: 'maersk.svg' },
    { name: 'Mediterranean Shipping Company (MSC)', asset: 'msc.svg' }
  ];
  const logos = carriers.map(item => '<li class="shipping-logo">' + (item.asset ?
    '<img src="/shipping-logo/' + item.asset + '" alt="' + esc(item.name) + '" loading="lazy" decoding="async">' :
    image(item.logo, item.name)) + '</li>').join('');
  return '<section class="wrap section shipping-partners"><div class="section-head"><div>' +
    format('h2', partners.length ? t('Shipping partners', 'Mitra pengiriman') : t('Ocean shipping lines', 'Operator pelayaran')) +
    (partners.length ? '' : format('p', t('Examples of ocean carriers. Contact sales to confirm the shipping line for your order.', 'Contoh operator pelayaran. Hubungi tim sales untuk mengonfirmasi operator pengiriman pesanan Anda.'))) +
    '</div></div><div class="shipping-ticker" tabindex="0" role="region" aria-label="' +
    t('Shipping logos', 'Logo pengiriman') + '"><div class="shipping-track"><ul class="shipping-logos">' + logos +
    '</ul><ul class="shipping-logos shipping-copy" aria-hidden="true">' + logos + '</ul></div></div>' +
    ((settings.shippingPhoto ?? '19.jpeg') ? '<figure class="shipping-photo">' +
      image(settings.shippingPhoto ?? '19.jpeg', t('Cargo terminal illustration', 'Ilustrasi terminal kargo')) +
      (illustrativePhotos[settings.shippingPhoto ?? '19.jpeg'] ? format('figcaption', t(...illustrativePhotos[settings.shippingPhoto ?? '19.jpeg'])) : '') +
      '</figure>' : '') + '</section>';
}


