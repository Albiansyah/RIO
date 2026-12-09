import { esc, image, format, button } from './html.mjs';
import { photoField } from './catalog.mjs';

export const networks = {
  instagram: ['Instagram', '◎'],
  facebook: ['Facebook', 'f'],
  linkedin: ['LinkedIn', 'in'],
  youtube: ['YouTube', '▶'],
  tiktok: ['TikTok', '♪']
};
const pair = (en, id) => ({ en, id });
export const features = {
  heroPhotos: ['9.jpeg', '12.jpeg'], partners: [], shippingPhoto: '19.jpeg',
  autoplay: true, interval: 6, map: true, lat: -2.5, lon: 118, socials: {},
  location: pair('Indonesia', 'Indonesia'),
  shipping: pair(
    'Share your destination port, estimated volume and packaging requirements for a shipping quote.',
    'Cantumkan pelabuhan tujuan, perkiraan volume, dan kebutuhan kemasan untuk mendapatkan penawaran pengiriman.'
  )
};
export const articles = [
  { id: 'choose-a-shape', enabled: true, image: '1.jpeg',
    title: pair('Choosing a briquette shape', 'Memilih bentuk briket'),
    body: pair('Compare the shape, dimensions and intended use before requesting a sample. Share the target specifications with sales so that the proposed product can be evaluated against your requirements.',
      'Bandingkan bentuk, ukuran, dan tujuan penggunaan sebelum meminta sampel. Sampaikan spesifikasi yang dibutuhkan kepada sales agar produk yang ditawarkan bisa dievaluasi sesuai kebutuhan.') },
  { id: 'prepare-a-quote', enabled: true, image: '6.jpeg',
    title: pair('What to include in an export inquiry', 'Informasi untuk permintaan ekspor'),
    body: pair('Identify the briquette shape, expected quantity, packaging format and destination. Ask which samples, documents and shipping terms are available for the order.',
      'Tentukan bentuk briket, perkiraan jumlah, format kemasan, dan tujuan pengiriman. Tanyakan sampel, dokumen, serta ketentuan pengiriman yang tersedia untuk pesanan tersebut.') }
];

export function readFeatureForm(form, photos) {
  const coordinate = (name, min, max, fallback) => {
    const text = form.get(name)?.trim();
    const value = text ? Number(text) : fallback;
    if (!Number.isFinite(value) || value < min || value > max) throw new Error('Koordinat peta di luar rentang.');
    return value;
  };
  const socials = {};
  for (const key of Object.keys(networks)) {
    const value = form.get(key)?.trim();
    if (!value) continue;
    let url;
    try { url = new URL(value); } catch { throw new Error('Tautan ' + networks[key][0] + ' harus berupa URL HTTPS.'); }
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Tautan sosial harus menggunakan HTTPS.');
    socials[key] = url.href;
  }
  const interval = Number(form.get('interval'));
  if (!Number.isInteger(interval) || interval < 4 || interval > 30) throw new Error('Interval carousel harus 4–30 detik.');
  return {
    heroPhotos: form.has('hero_0') ? [0, 1, 2].map(i => form.get('hero_' + i)).filter(photo => photos.includes(photo)) : features.heroPhotos,
    shippingPhoto: form.has('shipping_photo') ? (photos.includes(form.get('shipping_photo')) ? form.get('shipping_photo') : '') : features.shippingPhoto,
    partners: [0, 1, 2, 3].map(i => ({
      name: (form.get('partner_name_' + i) ?? '').trim().slice(0, 100),
      logo: photos.includes(form.get('partner_logo_' + i)) ? form.get('partner_logo_' + i) : ''
    })).filter(item => item.name || item.logo),
    autoplay: form.has('autoplay'), interval, map: form.has('map'),
    lat: coordinate('lat', -85, 85, features.lat), lon: coordinate('lon', -180, 180, features.lon), socials,
    location: pair(form.get('location_en')?.trim(), form.get('location_id')?.trim()),
    shipping: pair(form.get('shipping_en')?.trim(), form.get('shipping_id')?.trim())
  };
}

export function featuresEditor(settings, photos) {
  const field = (name, label, value, attrs = '') => '<label>' + label +
    '<input name="' + name + '" value="' + esc(value) + '" ' + attrs + '></label>';
  const check = (name, label) => '<label class="check"><input name="' + name + '" type="checkbox"' +
    (settings[name] ? ' checked' : '') + '>' + label + '</label>';
  const localized = (name, nameLabel) => ['id', 'en'].map(lang => '<label>' + nameLabel + ' ' + lang.toUpperCase() +
    '<textarea rows="3" name="' + name + '_' + lang + '">' + esc(settings[name][lang]) + '</textarea></label>').join('');
  return '<form class="editor feature-editor" method="post"><fieldset><legend>Foto tambahan hero</legend>' +
    '<p>Foto utama diatur pada bagian hero. Tambahkan minimal dua foto berbeda untuk slideshow.</p><div class="edit-grid">' +
    [0, 1, 2].map(i => photoField(photos, 'hero_' + i, 'Foto tambahan ' + (i + 1),
      (settings.heroPhotos ?? features.heroPhotos)[i])).join('') + '</div></fieldset>' +
    '<fieldset><legend>Logo shipping partner</legend>' + photoField(photos, 'shipping_photo', 'Foto shipping', settings.shippingPhoto ?? features.shippingPhoto) + '<p>Unggah logo dari tab Foto, lalu isi nama dan pilih logonya setelah kerja sama dikonfirmasi.</p><div class="edit-grid">' +
    [0, 1, 2, 3].map(i => field('partner_name_' + i, 'Nama partner ' + (i + 1), settings.partners?.[i]?.name, 'maxlength="100"') +
      photoField(photos, 'partner_logo_' + i, 'Logo partner ' + (i + 1), settings.partners?.[i]?.logo)).join('') +
    '</div></fieldset><fieldset><legend>Carousel produk</legend>' +
    check('autoplay', 'Geser otomatis') + field('interval', 'Jeda (detik)', settings.interval, 'type="number" min="4" max="30" required') +
    '</fieldset><fieldset><legend>Peta</legend>' + check('map', 'Tampilkan peta') +
    '<div class="edit-grid">' + localized('location', 'Label lokasi') +
    field('lat', 'Latitude', settings.lat, 'type="number" step="any" min="-85" max="85"') +
    field('lon', 'Longitude', settings.lon, 'type="number" step="any" min="-180" max="180"') +
    '</div><p>Koordinat awal menampilkan Indonesia secara umum. Ubah setelah lokasi perusahaan dikonfirmasi.</p></fieldset>' +
    '<fieldset><legend>Shipping dan media sosial</legend><div class="edit-grid">' + localized('shipping', 'Informasi shipping') +
    Object.entries(networks).map(([key, [label]]) => field(key, label, settings.socials[key], 'type="url" placeholder="https://"')).join('') +
    '</div></fieldset><button name="action" value="features">Simpan draf</button></form>';
}

export function renderFeatures(data, lang, prefix) {
  const t = (en, id) => lang === 'id' ? id : en;
  const settings = data.features ?? features;
  const entries = (data.articles ?? articles).filter(article => article.enabled);
  const newsTitle = t('Articles & updates', 'Artikel & kabar');
  const articleHref = entry => prefix + '/news/' + encodeURIComponent(entry.id);
  const paragraphs = entry => (entry.body[lang] ?? '').split(/\n\s*\n/).filter(Boolean);
  const newsCards = cards => '<div class="news-grid">' + cards.map(entry => {
    const href = articleHref(entry);
    return '<article id="' + esc(entry.id) + '" class="news-card">' +
      (entry.image ? '<a class="news-photo" href="' + href + '" aria-label="' + esc(entry.title[lang]) + '">' +
        image(entry.image, '') + '</a>' : '') +
      '<div class="news-copy"><h3><a href="' + href + '">' + esc(entry.title[lang]) + '</a></h3>' +
      '<p class="news-excerpt">' + esc(paragraphs(entry)[0]) + '</p>' +
      button(href, t('Read article', 'Baca artikel'), 'outline') + '</div></article>';
  }).join('') + '</div>';

  const news = (home = false) => entries.length || !home ?
    '<section class="wrap section news-section" id="news"><div class="section-head"><div>' +
    format(home ? 'h2' : 'h1', newsTitle) + '<p class="news-section-lead">' +
    t('Practical reading on briquette selection, packaging and export inquiries.',
      'Panduan praktis memilih briket, menyiapkan kemasan, dan meminta penawaran ekspor.') + '</p></div>' +
    (home ? button(prefix + '/news', t('All articles', 'Semua artikel'), 'outline') : '') +
    '</div>' + newsCards(home ? entries.slice(0, 3) : entries) + '</section>' : '';

  const articlePage = entry => {
    const topics = { 'briquette-sample-checklist': ['choose-a-shape', 'briquette-packaging-brief'],
      'choose-a-shape': ['briquette-sample-checklist'], 'briquette-packaging-brief': ['prepare-a-quote', 'compare-export-quotations'],
      'prepare-a-quote': ['compare-export-quotations', 'briquette-packaging-brief'],
      'compare-export-quotations': ['prepare-a-quote', 'briquette-packaging-brief'] };
    const preferred = topics[entry.id] ?? [];
    const related = [...entries.filter(item => preferred.includes(item.id)),
      ...entries.filter(item => item.id !== entry.id && !preferred.includes(item.id))].slice(0, 3);
    return '<article class="wrap article-reader"><header class="article-heading">' +
      '<a href="' + prefix + '/news">' + t('Back to articles', 'Kembali ke artikel') + '</a>' +
      format('h1', entry.title[lang]) + '</header>' +
      (entry.image ? '<figure class="article-poster">' + image(entry.image, entry.title[lang], true) + '</figure>' : '') +
      '<div class="article-body">' + paragraphs(entry).map(paragraph => format('p', paragraph)).join('') + '</div></article>' +
      (related.length ? '<section class="wrap section related-articles"><div class="section-head"><div>' +
        format('h2', t('Related articles', 'Artikel terkait')) + '</div></div>' + newsCards(related) + '</section>' : '');
  };


  const map = () => {
    if (!settings.map) return '';
    const { lat, lon } = settings;
    const country = lat === features.lat && lon === features.lon;
    const label = settings.location[lang] || t('Map', 'Peta');
    const span = country ? [26, 13] : [.035, .025];
    const bounds = [Math.max(-180, lon - span[0]), Math.max(-85, lat - span[1]),
      Math.min(180, lon + span[0]), Math.min(85, lat + span[1])];
    const params = new URLSearchParams({ bbox: bounds.join(','), layer: 'mapnik' });
    if (!country) params.set('marker', lat + ',' + lon);
    const embed = 'https://www.openstreetmap.org/export/embed.html?' + params;
    const full = 'https://www.openstreetmap.org/#map=' + (country ? 5 : 14) + '/' + lat + '/' + lon;

    // Struktur baru: section full-width, iframe langsung dimuat, card melayang di atas
    return '<section class="map-section-new">' +
      '<div class="map-container">' +
        '<iframe src="' + esc(embed) + '" title="' + esc(label) + '" loading="lazy" class="map-iframe"></iframe>' +
        '<div class="map-overlay-card">' +
          '<span class="section-kicker">' + t('Location', 'Lokasi') + '</span>' +
          format('h2', label) +
          '<p>' + t('Contact sales to confirm the appropriate meeting or shipping location.', 'Hubungi tim sales untuk mengonfirmasi lokasi pertemuan atau pengiriman yang sesuai.') + '</p>' +
          button(full, t('Open in OpenStreetMap', 'Buka di OpenStreetMap'), 'primary') +
        '</div>' +
      '</div>' +
    '</section>';
  };

  const footer = () => {
    const social = Object.entries(networks).filter(([key]) => settings.socials[key]).map(([key, [label, icon]]) =>
      '<a href="' + esc(settings.socials[key]) + '" aria-label="' + label + '" title="' + label +
      '"><span aria-hidden="true">' + icon + '</span></a>').join('');
    return '<div class="wrap footer-shipping">' +
      (settings.shipping[lang] ? '<div>' + format('h2', t('Shipping inquiries', 'Informasi pengiriman')) +
      format('p', settings.shipping[lang]) + '<a href="' + prefix + '/export">' + t('Export information', 'Informasi ekspor') + '</a></div>' : '') +
      '<div>' + format('h2', t('Contact', 'Kontak')) + data.emails.map(email =>
        '<a href="mailto:' + esc(email) + '">' + esc(email) + '</a>').join('') +
      (social ? '<nav class="social-links" aria-label="' + t('Social media', 'Media sosial') + '">' + social + '</nav>' : '') + '</div></div>';
  };
  return { news, articlePage, map, footer, settings };
}



