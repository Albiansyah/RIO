import { cloud, readOnlyPreview, loadState, saveState, WriteConflict, digest, sessionExists, startSession, endSession, allowRequest, chunkLimit, writeMedia, deleteMedia, stagePart, readParts, clearParts } from './storage.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { esc, image, button, page, format } from './html.mjs';
import { publicPage } from './public.mjs';
import { inbox, inquiryFields, validInquiry } from './inquiry.mjs';
import { enrichDraft } from './content-seed.mjs';
import { addCatalogIllustrations, companyPages, editablePages, extendCatalog, normalizeProductIds, productFields, readProductFields } from './catalog.mjs';
import { brandContent, brandingEditor, dashboard, favicon } from './branding.mjs';
import { articles, features, featuresEditor, readFeatureForm } from './features.mjs';
import { videoFormat, videoLimit, videoPattern, videoPlayer, serveMedia } from './video.mjs';
import { hasExtraMedia, mediaFields, readExtraMedia } from './item-media.mjs';
import { randomBytes, timingSafeEqual, scryptSync } from 'node:crypto';

const brand = 'NB Coconut Charcoal Indonesia';
const adminScript = fs.readFileSync(new URL('./admin.js', import.meta.url));
const adminScriptVersion = digest(adminScript).slice(0, 12);
const domain = 'nbcoconutcharcoalindonesia.com';
const initial = process.env.NB_ADMIN_PASSWORD ?? (process.env.NODE_ENV === 'production' ? '' : 'NBC2026!');
const pair = (en, id) => ({ en, id });
const block = (type, title, body, image = '', layout = 'split') =>
  ({ type, title, body, image, layout, enabled: true });
const defaults = {
  branding: { logo: '', icon: '' },
  articles: structuredClone(articles),
  features,
  emails: ['sales@' + domain, 'info@' + domain],
  sections: [
    block('hero', pair('Indonesian charcoal briquettes', 'Briket arang Indonesia'), pair('Explore briquette shapes for your sourcing needs. Contact us to discuss specifications, packaging and export orders.', 'Temukan bentuk briket untuk kebutuhan Anda. Hubungi kami untuk membahas spesifikasi, kemasan, dan pemesanan ekspor.'), '10.jpeg'),
    block('products', pair('Explore the briquettes', 'Pilihan briket'), pair('Browse by shape and ask us about available specifications.', 'Lihat pilihan berdasarkan bentuk dan tanyakan spesifikasi yang tersedia.')),
    { page: 'about', ...block('content', pair('About the company', 'Tentang perusahaan'), pair('We handle inquiries for charcoal briquettes from Indonesia.', 'Kami melayani pertanyaan mengenai briket arang dari Indonesia.'), '11.jpeg') },
    { page: 'export', ...block('content', pair('Packaging and export', 'Kemasan dan ekspor'), pair('Share your quantity, packaging preferences and destination to discuss your order.', 'Sampaikan jumlah, preferensi kemasan, dan tujuan pengiriman untuk membahas pesanan Anda.'), '6.jpeg') },
    block('contact', pair('Tell us what you need', 'Ceritakan kebutuhan Anda'), pair('Include the briquette shape, estimated quantity and destination.', 'Cantumkan bentuk briket, perkiraan jumlah, dan tujuan pengiriman.'))
  ],
  products: [
    block('product', pair('Cube briquettes', 'Briket kubus'), pair('Cube-shaped charcoal briquettes.', 'Briket arang berbentuk kubus.'), '1.jpeg'),
    block('product', pair('Pillow briquettes', 'Briket bantal'), pair('Rounded pillow-shaped briquettes.', 'Briket dengan bentuk bantal membulat.'), '2.jpeg'),
    block('product', pair('Hollow briquettes', 'Briket batang berlubang'), pair('Browse the hollow briquette shapes.', 'Lihat pilihan bentuk briket batang berlubang.'), '3.jpeg'),
    block('product', pair('Cylindrical briquettes', 'Briket silinder'), pair('Solid cylindrical briquettes.', 'Briket berbentuk silinder padat.'), '5.jpeg')
  ],
  photos: Array.from({ length: 15 }, (_, i) => (i + 1) + '.jpeg')
};
enrichDraft(defaults);
normalizeProductIds(defaults);
extendCatalog(defaults);
addCatalogIllustrations(defaults);

const read = async () => {
  const data = await loadState(defaults);
  data.videos ??= [];
  data.inquiries ??= [];
  for (const version of [data, data.published].filter(Boolean)) {
    version.branding ??= { logo: '', icon: '' };
    version.features ??= structuredClone(features);
    version.articles ??= structuredClone(articles);
    normalizeProductIds(version);
    version.sections.filter(item => item.type === 'content').forEach((item, index) => {
      item.page ??= index === 1 ? 'export' : 'about';
    });
  }
  enrichDraft(data);
  for (const version of [data, data.published].filter(Boolean)) {
    extendCatalog(version);
    addCatalogIllustrations(version);
  }
  return data;
};
async function updateState(change) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const latest = await read();
    change(latest);
    try { await saveState(latest); return; }
    catch (error) { if (!(error instanceof WriteConflict) || attempt === 3) throw error; }
  }
}

const usernameFor = data => data.login?.username ?? 'admin';
const credentialKey = data => digest((data.credential?.hash ?? initial) +
  (data.login ? JSON.stringify(data.login) : ''));
const videoInUse = (site, id, enabledOnly = false) => [...site.sections, ...site.products].some(item =>
  (!enabledOnly || item.enabled) && (item.video === id || hasExtraMedia(item, 'video', id)));
const photoInUse = (site, name) =>
  Object.values(site.branding ?? {}).includes(name) ||
  [...site.sections, ...site.products, ...(site.articles ?? [])].some(item =>
    [item.image, item.details?.labPhoto, item.details?.packagePhoto].includes(name) || hasExtraMedia(item, 'photo', name)) ||
  (site.features?.heroPhotos ?? features.heroPhotos).includes(name) ||
  (site.features?.shippingPhoto ?? features.shippingPhoto) === name ||
  (site.features?.partners ?? []).some(partner => partner.logo === name);


function matches(value, saved) {
  if (value.length > 256 || (!saved && initial.length < 8)) return false;
  const salt = saved?.salt ?? 'nb-initial';
  return timingSafeEqual(scryptSync(value, salt, 64), saved ? Buffer.from(saved.hash, 'hex') : scryptSync(initial, salt, 64));
}

const uiIcon = path => '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>';
const actionLabel = (path, label) => uiIcon(path) + '<span class="action-label">' + label + '</span>';
const publishIcon = 'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5';

function fields(item, name, index, photos, videos) {
  const input = (field, label, value, multiline = false) =>
    '<label>' + label + (multiline
      ? '<textarea rows="3" name="' + field + '">' + esc(value) + '</textarea>'
      : '<input required name="' + field + '" value="' + esc(value) + '">') +
    '</label>';

  const thumb = item.image
    ? '<div class="editor-current-photo">' + image(item.image, '') + '</div>'
    : '';

  return '<form class="editor" method="post">' +
    '<input type="hidden" name="collection" value="' + name + '">' +
    '<input type="hidden" name="index" value="' + index + '">' +
    '<input type="hidden" name="item_sig" value="' + digest(JSON.stringify(item)) + '">' +

    '<fieldset><legend>Konten</legend><div class="edit-grid">' +
      input('title_en', 'Judul EN', item.title.en) +
      input('title_id', 'Judul ID', item.title.id) +
      input('body_en', 'Isi EN', item.body.en, true) +
      input('body_id', 'Isi ID', item.body.id, true) +
    '</div></fieldset>' +

    '<fieldset><legend>Media & Tata Letak</legend>' +
      thumb +
      '<div class="edit-grid">' +
        '<label>Foto<select name="image">' +
          '<option value="">Tanpa foto</option>' +
          photos.map(photo =>
            '<option ' + (photo === item.image ? 'selected ' : '') +
            'value="' + photo + '">' + photo + '</option>'
          ).join('') +
        '</select></label>' +
        (name !== 'articles' ? '<label>Video<select name="video"><option value="">Tanpa video</option>' +
          videos.map(video => '<option value="' + esc(video.id) + '"' + (item.video === video.id ? ' selected' : '') +
          '>' + esc(video.label) + '</option>').join('') + '</select></label>' : '') +
        '<label>Layout<select name="layout">' +
          '<option value="split"' + (item.layout === 'split' ? ' selected' : '') + '>Dua kolom</option>' +
          '<option value="stack"' + (item.layout === 'stack' ? ' selected' : '') + '>Bertumpuk</option>' +
        '</select></label>' +
        (item.type === 'content'
          ? '<label>Halaman<select name="page">' +
              Object.entries(editablePages).map(([key, label]) => '<option value="' + key + '"' +
                (item.page === key ? ' selected' : '') + '>' + esc(label) + '</option>').join('') +
            '</select></label>'
          : '') +
      '</div>' +
    '</fieldset>' +

    (name === 'articles' ? '' : '<input type="hidden" name="extra_media_edit" value="1">' + mediaFields(item, photos, videos)) +
    (name === 'products' ? productFields(item, photos) : '') +
    '<fieldset><legend>Visibilitas</legend>' +
      '<label class="check"><input type="checkbox" name="enabled"' +
        (item.enabled ? ' checked' : '') + '> Tampilkan di website</label>' +
    '</fieldset>' +

    '<div class="actions editor-actions">' +
      '<button name="action" value="save" class="button primary">Simpan</button>' +
      '<button name="action" value="save-publish" class="button outline compact-action" aria-label="Simpan dan terbitkan" title="Simpan dan terbitkan">' +
      actionLabel(publishIcon, 'Simpan &amp; terbitkan') + '</button>' +
      '<button name="action" value="up" class="button ghost compact-action" aria-label="Naikkan" title="Naikkan" formnovalidate>' +
      actionLabel('M12 19V5m-6 6 6-6 6 6', 'Naik') + '</button>' +
      '<button name="action" value="down" class="button ghost compact-action" aria-label="Turunkan" title="Turunkan" formnovalidate>' +
      actionLabel('M12 5v14m-6-6 6 6 6-6', 'Turun') + '</button>' +
      '<button name="action" value="remove" class="button danger" formnovalidate>Hapus</button>' +
    '</div>' +
  '</form>';
}

function publication(data) {
  return {
    sections: data.sections, products: data.products, emails: data.emails,
    articles: data.articles, features: data.features, branding: data.branding,
    catalogRevision: data.catalogRevision, catalogMediaRevision: data.catalogMediaRevision
  };
}

function admin(data, status, selected) {
  const panels = { dashboard: 'Dashboard', inbox: 'Kotak Masuk', sections: 'Halaman', products: 'Produk', articles: 'Artikel', branding: 'Identitas', features: 'Pengaturan', photos: 'Foto', videos: 'Video', account: 'Akun' };
  const tab = Object.hasOwn(panels, selected) ? selected : 'dashboard';
  const strokes = {
    dashboard: 'M3 3h7v7H3zm11 0h7v7h-7zm0 11h7v7h-7zM3 14h7v7H3z',
    inbox: 'M4 4h16l2 11v5H2v-5zm-2 11h6l2 2h4l2-2h6',
    sections: 'M6 3h9l4 4v14H6zm8 0v5h5M9 12h7m-7 4h7',
    products: 'm12 3 8 4.5v9L12 21l-8-4.5v-9zm-8 4.5 8 4.5 8-4.5M12 12v9',
    articles: 'M4 5h16v14H4zm3 4h5v5H7zm8 0h2m-2 4h2m-10 3h10',
    branding: 'M12 3l9 9-9 9-9-9zm0 5v8m-4-4h8',
    features: 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4',
    photos: 'M3 4h18v16H3zm1 12 5-5 4 4 3-3 5 5M16 8h.01',
    videos: 'M3 5h18v14H3zm7 4 5 3-5 3z',
    account: 'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2'
  };
  const nav = Object.entries(panels).map(([key, label]) => '<a href="/admin?tab=' + key + '"' +
    (key === tab ? ' aria-current="page"' : '') + '><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    strokes[key] + '"/></svg><span>' + label + '</span></a>').join('');


  const synced = data.published && JSON.stringify(publication(data)) === JSON.stringify(publication(data.published));
  const draftStatus = !data.published ? 'Belum terbit' : synced ? 'Draf sudah terbit' : 'Ada perubahan belum terbit';
  const draftState = '<span class="badge ' + (synced ? 'badge-ok' : 'badge-warn') + '">' + draftStatus + '</span>';

  const list = () => data[tab].map((item, index) =>
    '<details class="editor-card">' +
      '<summary>' +
        (item.image
          ? '<span class="editor-thumb">' + image(item.image, '') + '</span>'
          : '<span class="editor-thumb editor-thumb--empty" aria-hidden="true">—</span>') +
        '<span class="editor-card-title">' + esc(item.title.id) + '</span>' +
        (item.enabled === false ? '<span class="badge badge-muted">Nonaktif</span>' : '') +
      '</summary>' +
      fields(item, tab, index, data.photos, data.videos) +
    '</details>'
  ).join('') +
  '<form method="post" class="add-row">' +
    '<input type="hidden" name="collection" value="' + tab + '">' +
    '<button name="action" value="add" class="button outline">+ Tambah ' +
      ({ sections: 'bagian', products: 'produk', articles: 'artikel' })[tab] +
    '</button>' +
  '</form>';

  const emails = () => '<form class="editor" method="post"><div class="edit-grid">' +
    data.emails.map((email, i) => '<label>Email ' + (i + 1) + '<input type="email" name="email" required value="' + esc(email) + '"></label>').join('') +
    '</div><button name="action" value="emails" class="button primary">Simpan Email</button></form>';

  const photos = () => '<form class="editor media-upload" id="upload"><label>Pilih foto JPEG, PNG, atau WebP<input type="file" id="photo" required accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></label>' +
    '<p role="status" id="upload-status"></p>' +
    '<fieldset class="photo-crop" hidden><legend>Atur potongan foto</legend><div class="crop-workspace"><figure class="crop-preview"><canvas role="img" aria-label="Pratinjau potongan foto"></canvas><figcaption>Pratinjau hasil potongan</figcaption></figure><div class="crop-controls">' +
    '<label>Penempatan<select name="ratio"><option value="original">Rasio asli</option><option value="hero">Hero lebar · 16:9</option><option value="mobile">Hero HP · 9:16</option><option value="product">Foto produk · 4:3</option><option value="square">Persegi · 1:1</option></select></label>' +
    '<label>Zoom<input name="zoom" type="range" min="1" max="3" value="1" step=".01"></label>' +
    '<label>Geser kiri–kanan<input name="cropX" type="range" min="0" max="100" value="50"></label>' +
    '<label>Geser atas–bawah<input name="cropY" type="range" min="0" max="100" value="50"></label>' +
    '<output class="crop-dimensions"></output></div></div></fieldset>' +
    '<button class="button primary" type="submit" data-crop-upload hidden disabled>Unggah hasil crop</button></form><div class="photo-grid">' +
    data.photos.map(photo => '<form method="post" class="photo-item">' + image(photo, photo) + '<input type="hidden" name="photo" value="' + esc(photo) + '"><button name="action" value="deletePhoto" class="button danger icon-only" aria-label="Hapus foto" formnovalidate>×</button></form>').join('') + '</div>';

  const videos = () => '<form class="editor media-upload" id="video-upload"><label>Nama video<input name="label" maxlength="100" required></label><label>Video MP4 atau WebM (maks. 25 MiB)<input name="video" type="file" required accept="video/mp4,video/webm"></label><button type="submit" class="button primary">Unggah video</button><progress max="100" value="0" aria-label="Progres unggah video" hidden></progress><p role="status"></p></form>' +
    '<p>Pilih video di editor Halaman atau Produk, lalu gunakan Simpan &amp; terbitkan.</p><ul class="video-library">' +
    data.videos.map(video => '<li><details><summary>' + esc(video.label) + '</summary>' + videoPlayer(video.id, video.label) + '</details>' +
      '<form method="post"><input type="hidden" name="video" value="' + video.id + '"><button name="action" value="deleteVideo" class="button outline">Hapus</button></form></li>').join('') + '</ul>';

  const account = () => '<form method="post" class="editor account-editor"><div class="edit-grid">' +
    '<label>Username<input name="login_username" value="' + esc(usernameFor(data)) + '" required minlength="3" maxlength="64" autocomplete="username"></label>' +
    '<label>Email login<input name="login_email" type="email" value="' + esc(data.login?.email) + '" maxlength="254" autocomplete="email"></label></div>' +
    '<label>Kata sandi saat ini<input type="password" name="current" required autocomplete="current-password"></label>' +
    '<div class="edit-grid"><label>Kata sandi baru<input type="password" name="next" minlength="8" maxlength="256" autocomplete="new-password"></label>' +
    '<label>Ulangi kata sandi baru<input type="password" name="confirm" minlength="8" maxlength="256" autocomplete="new-password"></label></div>' +
    '<p>Kosongkan kata sandi baru jika hanya mengubah username atau email.</p><button name="action" value="account" class="button primary">Simpan akun</button></form>';

  const renderers = { dashboard: () => dashboard(data, draftStatus), inbox: () => inbox(data.inquiries), branding: () => brandingEditor(data.branding), sections: list, products: list, articles: list, features: () => featuresEditor(data.features, data.photos) + emails(), photos, videos, account };

  return page('id', 'Admin | ' + brand,
    '<main class="wrap admin" data-cloud-upload="' + (cloud ? 'true' : 'false') + '">' +
      '<header class="admin-header">' +
        '<a class="admin-brand" href="/admin" aria-label="Dashboard"><span class="brand">' + brandContent(data.published?.branding) + '</span></a>' +
        '<div class="admin-actions">' +
          '<details class="admin-preview"><summary class="button outline compact-action" aria-label="Pratinjau website" title="Pratinjau website">' +
            actionLabel('M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Zm10-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z', 'Pratinjau') +
          '</summary><div>' + button('/preview/id', 'Bahasa Indonesia', 'outline') + button('/preview/en', 'English', 'outline') + '</div></details>' +
          '<form method="post" class="inline-form">' +
            '<input type="hidden" name="tab" value="' + tab + '">' +
            '<button name="action" value="publish" class="button primary compact-action" aria-label="Publikasikan" title="Publikasikan">' + actionLabel(publishIcon, 'Publikasikan') + '</button>' +
            '<button name="action" value="logout" class="button outline compact-action" aria-label="Keluar" title="Keluar" formnovalidate>' +
              actionLabel('M10 4H4v16h6m4-12 4 4-4 4m-6-4h10', 'Keluar') + '</button>' +
          '</form>' +
          '<button class="admin-menu-toggle button outline" type="button" aria-label="Menu editor" aria-controls="admin-sidebar" aria-expanded="false" hidden>' +
            uiIcon('M4 6h16M4 12h16M4 18h16') + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="admin-layout">' +
      '<aside class="admin-sidebar" id="admin-sidebar"><nav class="admin-nav" aria-label="Bagian editor">' + nav + '</nav></aside>' +
      '<div class="admin-main">' +
      (status
        ? '<div class="toast" role="status" data-auto-hide="5000">' +
            '<span>' + esc(status) + '</span>' +
            '<button type="button" class="toast-close" aria-label="Tutup">&times;</button>' +
          '</div>'
        : '') +
      '<section class="admin-panel">' +
        '<div class="admin-page-heading">' + format('h1', panels[tab]) + (tab === 'dashboard' ? '' : draftState) + '</div>' +
        renderers[tab]() +
      '</section></div></div>' +
    '</main>' +
    '<script src="/admin.js?v=' + adminScriptVersion + '" defer></script>', favicon(data.published?.branding)
  );
}

function login(branding, error = '') {
  return page('id', 'Login | ' + brand,
    '<main class="wrap login-page"><div class="login-card"><div class="brand" aria-hidden="true">' +
    brandContent(branding) + '</div><h1>Login</h1>' +
    (error ? '<p class="login-error" role="alert">' + esc(error) + '</p>' : '') +
    '<form method="post"><label>Username atau email<input name="username" required autocomplete="username" maxlength="254"></label>' +
    '<label>Kata sandi<input name="password" type="password" required autocomplete="current-password"></label>' +
    '<div class="login-actions">' + button('/id', 'Ke Beranda', 'outline') +
    '<button type="submit" class="button primary">Masuk</button></div></form></div></main>', favicon(branding));
}


async function body(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('Ukuran melebihi batas.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function photoType(bytes) {
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'jpeg';
  if (bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png';
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'webp';
}

export async function handleRequest(req, res, { staticSite = false } = {}) {
  const url = new URL(req.url, 'http://localhost');
  const route = url.pathname;
  const send = (status, content, type = 'text/html; charset=utf-8') => {
    res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin' });
    res.end(content);
  };
  const redirect = (location, cookie) => {
    res.writeHead(303, { Location: location, ...(cookie ? { 'Set-Cookie': cookie } : {}) });
    res.end();
  };
  try {
    if (route === '/') return redirect('/en');
    if (route === '/admin.js') {
      res.setHeader('Cache-Control', 'no-store');
      return send(200, adminScript, 'text/javascript; charset=utf-8');
    }
    if (['/style.css', '/public.js'].includes(route)) return send(200, fs.readFileSync(route.slice(1)), route.endsWith('.css') ? 'text/css' : 'text/javascript');
    const carrierLogo = /^\/shipping-logo\/(maersk|msc)\.svg$/.exec(route);
    if (carrierLogo) return send(200, fs.readFileSync(path.join('Asset', carrierLogo[1] + '.svg')), 'image/svg+xml');
    const photo = /^\/photo\/([a-f0-9-]+\.(jpeg|png|webp))$/.exec(route);
    if (photo && /^\d{1,2}\.jpeg$/.test(photo[1])) {
      const source = path.join('Asset', photo[1]);
      return fs.existsSync(source) ? send(200, fs.readFileSync(source), 'image/' + photo[2]) : send(404, 'Foto tidak ditemukan.');
    }
    const data = readOnlyPreview ? defaults : await read();
    const publishedSite = data.published ?? defaults;
    const inquiryRoute = /^\/(en|id)\/inquiry$/.exec(route);
    if (inquiryRoute) {
      if (readOnlyPreview) {
        const language = inquiryRoute[1];
        const message = language === 'id' ? 'Ajuan belum dikirim. Hubungi tim sales melalui WhatsApp.' :
          'Your inquiry was not sent. Contact sales through WhatsApp.';
        return send(503, page(language, message, '<main class="wrap section"><div class="copy-block">' +
          format('h1', message) + button('/' + language + '/contact#quick-inquiry', language === 'id' ? 'Buka kontak' : 'Open contact') +
          '</div></main>', '<meta name="robots" content="noindex">'));
      }
      if (req.method !== 'POST') return send(405, 'Metode tidak tersedia.');
      if (req.headers['sec-fetch-site'] === 'cross-site') return send(403, 'Permintaan ditolak.');
      if (Number(req.headers['content-length']) > 32 * 1024) return send(413, 'Ajuan terlalu panjang.');
      const form = new URLSearchParams((await body(req, 32 * 1024)).toString());
      const [, language] = inquiryRoute;
      const source = form.get('source') === 'contact' ? 'contact' : '';
      const location = '/' + language + (source ? '/contact' : '');
      const values = inquiryFields(form);
      if (!validInquiry(values)) {
        return send(422, publicPage(language, publishedSite, source, false, { inquiry: { status: 'invalid', values } }));
      }
      if (!form.get('website')) {
        if (!await allowRequest(req, 'inquiry', 12)) return send(429, 'Terlalu banyak ajuan. Coba beberapa menit lagi.');
        const entry = { id: randomBytes(12).toString('hex'), ...values, createdAt: new Date().toISOString(), read: false };
        await updateState(latest => latest.inquiries.push(entry));
      }
      return redirect(location + '?inquiry=sent#quick-inquiry');
    }
    const publicRoute = /^\/(en|id)(?:\/(products|about|export|contact|news)(?:\/([a-z0-9-]+))?)?$/.exec(route);
    const previewRoute = /^\/preview\/(en|id)(?:\/(products|about|export|contact|news)(?:\/([a-z0-9-]+))?)?$/.exec(route);
    const publicResult = (match, site, preview = false) => {
      const [, language, slug, detail] = match;
      const exists = !detail || (slug === 'news' && site.articles.some(entry => entry.enabled && entry.id === detail)) ||
        (slug === 'products' && site.products.some(entry => entry.enabled && entry.id === detail)) ||
        (slug === 'about' && Object.hasOwn(companyPages, detail) && site.sections.some(entry => entry.enabled && entry.page === detail));
      if (!exists) return send(404, language === 'id' ? 'Halaman tidak ditemukan.' : 'Page not found.');
      const inquiry = url.searchParams.get('inquiry') === 'sent' ? { status: 'sent' } : {};
      return send(200, publicPage(language, site, slug, preview, { article: slug === 'news' ? detail : '', product: slug === 'products' ? detail : '', company: slug === 'about' ? detail : '', inquiry, readOnly: readOnlyPreview, staticSite }));
    };
    if (publicRoute) return ['GET', 'HEAD'].includes(req.method) ? publicResult(publicRoute, publishedSite) : send(405, 'Metode tidak tersedia.');

    if (readOnlyPreview) {
      res.setHeader('Cache-Control', 'no-store');
      if (previewRoute) return redirect('/' + previewRoute.slice(1).filter(Boolean).join('/'));
      if (route === '/admin' || route.startsWith('/admin/')) {
        return send(503, page('id', 'Admin belum tersambung', '<main class="wrap section"><div class="copy-block">' +
          '<h1>Admin belum tersambung</h1><p>Halaman publik bisa dilihat. Sambungkan penyimpanan persisten untuk mengedit konten, menerima ajuan, dan mengunggah media.</p>' +
          button('/id', 'Lihat preview website') + '</div></main>', '<meta name="robots" content="noindex">'));
      }
      return send(404, 'Halaman tidak ditemukan.');
    }

    res.setHeader('Cache-Control', 'no-store');
    const token = /(?:^|; )nb_session=([a-f0-9]+)/.exec(req.headers.cookie ?? '')?.[1];
    const signedIn = await sessionExists(token, credentialKey(data));
    if (photo) {
      if (!photoInUse(publishedSite, photo[1]) && !(signedIn && data.photos.includes(photo[1])))
        return send(404, 'Foto tidak ditemukan.');
      return await serveMedia(req, res, photo[1], 'image/' + photo[2]);
    }
    if (req.method === 'POST' && req.headers['sec-fetch-site'] === 'cross-site') return send(403, 'Permintaan ditolak.');
    const requestedVideo = route.startsWith('/video/') ? route.slice(7) : '';
    if (requestedVideo && videoPattern.test(requestedVideo)) {
      const published = data.published ?? defaults;
      const allowed = videoInUse(published, requestedVideo, true);
      if (!allowed && !(signedIn && data.videos.some(video => video.id === requestedVideo))) return send(404, 'Video tidak ditemukan.');
      return await serveMedia(req, res, requestedVideo, requestedVideo.endsWith('.mp4') ? 'video/mp4' : 'video/webm');
    }
    if (route !== '/admin' && !previewRoute && route !== '/admin/upload' && route !== '/admin/upload-video' && route !== '/admin/upload-part') return send(404, 'Halaman tidak ditemukan.');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    if (route === '/admin/upload' || route === '/admin/upload-video') {
      if (req.method !== 'POST') return send(405, 'Metode tidak tersedia.');
      if (!signedIn || req.headers['x-nb-upload'] !== '1') return send(403, 'Silakan masuk.');
      const video = route === '/admin/upload-video';
      const limit = video ? videoLimit : 5 * 1024 * 1024;
      const label = url.searchParams.get('label')?.trim();
      if (video && (!label || label.length > 100)) return send(400, 'Isi nama video maksimal 100 karakter.');
      const upload = url.searchParams.get('upload');
      let bytes;
      if (upload) {
        if (!cloud || !/^[a-f0-9]{32}$/.test(upload)) return send(400, 'Upload tidak valid.');
        const parts = await readParts(token, upload);
        const count = Number(url.searchParams.get('count'));
        if (!count || parts.length !== count || parts.some((part, i) => part.part !== i || (i < count - 1 && part.content.length !== chunkLimit)))
          return send(400, 'Bagian file belum lengkap. Coba unggah ulang.');
        const size = parts.reduce((sum, part) => sum + part.content.length, 0);
        if (size > limit) return send(413, 'File terlalu besar.');
        bytes = Buffer.concat(parts.map(part => part.content), size);
      } else {
        if (Number(req.headers['content-length']) > limit) return send(413, 'File terlalu besar.');
        try { bytes = await body(req, limit); } catch { return send(413, 'File terlalu besar.'); }
      }
      const ext = video ? videoFormat(bytes) : photoType(bytes);
      if (!ext) return send(415, video ? 'Gunakan video MP4 atau WebM.' : 'Format gambar tidak didukung.');
      const id = randomBytes(16).toString('hex') + '.' + ext;
      await writeMedia(id, bytes, (video ? 'video/' : 'image/') + ext);
      try {
        await updateState(latest => {
          if (video) latest.videos.push({ id, label });
          else {
            latest.photos.push(id);
            const brandKey = url.searchParams.get('brand');
            if (brandKey === 'logo' || brandKey === 'icon') latest.branding[brandKey] = id;
          }
        });
      } catch (error) {
        await deleteMedia(id).catch(() => {});
        throw error;
      }
      if (upload) await clearParts(token, upload).catch(() => {});
      return send(video ? 201 : 200, video ? 'Video diunggah.' : 'Foto ditambahkan.');
    }
    if (route === '/admin/upload-part') {
      if (!cloud || req.method !== 'POST') return send(405, 'Metode tidak tersedia.');
      if (!signedIn || req.headers['x-nb-upload'] !== '1') return send(403, 'Silakan masuk.');
      const id = url.searchParams.get('id');
      const index = url.searchParams.get('index') ?? '';
      if (!/^[a-f0-9]{32}$/.test(id ?? '') || !/^[0-8]$/.test(index)) return send(400, 'Bagian upload tidak valid.');
      if (!await allowRequest(req, 'upload-part', 250)) return send(429, 'Terlalu banyak unggahan. Coba lagi nanti.');
      if (Number(req.headers['content-length']) > chunkLimit) return send(413, 'Bagian upload terlalu besar.');
      let bytes;
      try { bytes = await body(req, chunkLimit); } catch { return send(413, 'Bagian upload terlalu besar.'); }
      if (!bytes.length) return send(400, 'Bagian upload kosong.');
      await stagePart(token, id, Number(index), bytes);
      return send(200, 'Bagian diterima.');
    }

    if (previewRoute) return signedIn ? publicResult(previewRoute, data, true) : redirect('/admin');
    if (req.method === 'GET') return send(200, signedIn ? admin(data, url.searchParams.get('status'), url.searchParams.get('tab')) : login(data.published?.branding));
    if (req.method !== 'POST') return send(405, 'Metode tidak tersedia.');
    let form;
    try { form = new URLSearchParams((await body(req, 256 * 1024)).toString()); }
    catch { return send(413, 'Ukuran formulir melebihi batas.'); }
    if (!signedIn) {
      if (!data.credential && initial.length < 8) return send(503, 'Atur NB_ADMIN_PASSWORD minimal 8 karakter pada server.');
      if (!await allowRequest(req, 'login', 12)) return send(429, 'Terlalu banyak percobaan login. Coba beberapa menit lagi.');
      const identifier = form.get('username')?.trim().toLowerCase();
      if (!identifier || ![usernameFor(data).toLowerCase(), data.login?.email].includes(identifier) ||
          !matches(form.get('password') ?? '', data.credential)) {
        await new Promise(resolve => setTimeout(resolve, 350));
        return send(401, login(data.published?.branding, 'Username atau kata sandi salah.'));
      }
      const session = randomBytes(32).toString('hex');
      await startSession(session, credentialKey(data));
      return redirect('/admin', 'nb_session=' + session + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800' + (process.env.NODE_ENV === 'production' ? '; Secure' : ''));
    }
    const latest = await read();
    if (!await sessionExists(token, credentialKey(latest))) return redirect('/admin');
    const action = form.get('action');
    if (action === 'logout') {
      await endSession(token);
      return redirect('/admin', 'nb_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' + (process.env.NODE_ENV === 'production' ? '; Secure' : ''));
    }
    if (action === 'account' || action === 'password') {
      const next = form.get('next') ?? '';
      const username = (form.get('login_username') ?? usernameFor(latest)).trim();
      const email = (form.get('login_email') ?? latest.login?.email ?? '').trim().toLowerCase();
      if (!/^[a-zA-Z0-9._-]{3,64}$/.test(username) ||
          (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))) {
        return redirect('/admin?tab=account&status=' + encodeURIComponent('Periksa username dan format email login.'));
      }
      if (!matches(form.get('current') ?? '', latest.credential) || (next && (next.length < 8 || next.length > 256)) ||
          next !== (form.get('confirm') ?? '')) {
        return redirect('/admin?tab=account&status=' + encodeURIComponent('Periksa kata sandi saat ini dan konfirmasi kata sandi baru.'));
      }
      if (next || !latest.credential) {
        const salt = randomBytes(16).toString('hex');
        latest.credential = { salt, hash: scryptSync(next || form.get('current'), salt, 64).toString('hex') };
      }
      latest.login = { username, email };
      await saveState(latest);
      await startSession(token, credentialKey(latest));
      return redirect('/admin?tab=account&status=' + encodeURIComponent('Akun sudah diperbarui.'));
    }
    if (action === 'read-inquiry') {
      const entry = latest.inquiries.find(item => item.id === form.get('id'));
      if (!entry) return send(404, 'Ajuan tidak ditemukan.');
      entry.read = true;
      await saveState(latest);
      return redirect('/admin?tab=inbox');
    }
    if (action === 'deleteVideo') {
      const id = form.get('video');
      if (!videoPattern.test(id ?? '') || !latest.videos.some(video => video.id === id)) return send(404, 'Video tidak ditemukan.');
      const published = latest.published ?? defaults;
      const referenced = videoInUse(latest, id) || videoInUse(published, id);
      if (referenced) return redirect('/admin?tab=videos&status=' + encodeURIComponent('Lepas video dari draf dan publikasi sebelum menghapus.'));
      latest.videos = latest.videos.filter(video => video.id !== id);
      await saveState(latest);
      await deleteMedia(id);
      return redirect('/admin?tab=videos&status=' + encodeURIComponent('Video dihapus.'));
    }
    const collection = form.get('collection');
    const index = Number(form.get('index'));
    const items = ['sections', 'products', 'articles'].includes(collection) ? latest[collection] : [];
    const item = items[index];
    if (form.has('item_sig') && (!item || form.get('item_sig') !== digest(JSON.stringify(item))))
      return send(409, 'Item sudah berubah. Muat ulang editor sebelum menyimpan.');
    const publishing = action === 'publish' || action === 'save-publish';
    if (action === 'reset-logo' || action === 'reset-icon') {
      latest.branding[action.slice(6)] = '';
    }
    else if (action === 'emails') {
      const emails = form.getAll('email');
      if (emails.length !== 2 || emails.some(email => !/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email))) return send(400, 'Email tidak valid.');
      latest.emails = emails;
    } else if (action === 'features') {
      try { latest.features = readFeatureForm(form, latest.photos); }
      catch (error) { return redirect('/admin?tab=features&status=' + encodeURIComponent(error.message)); }
    } else if (action === 'deletePhoto') {
      const name = form.get('photo');
      const published = latest.published ?? defaults;
      if (photoInUse(latest, name) || photoInUse(published, name))
        return redirect('/admin?tab=photos&status=' + encodeURIComponent('Foto masih dipakai di draf atau website publik.'));
      latest.photos = latest.photos.filter(photo => photo !== name);
    } else if (action === 'add' && ['sections', 'products', 'articles'].includes(collection)) {
      items.push({ page: 'about', id: randomBytes(8).toString('hex'), ...block(collection === 'sections' ? 'content' : collection === 'articles' ? 'article' : 'product', pair('New entry', 'Entri baru'), pair('', '')), enabled: false });
    } else if (item && (action === 'save' || action === 'save-publish')) {
      if (form.has('extra_media_edit') && collection !== 'articles') {
        const media = readExtraMedia(form, latest.photos, latest.videos);
        if (!media) return send(400, 'Pilih maksimal 20 media dari pustaka yang tersedia.');
        item.media = media;
      }
      item.title = pair(form.get('title_en'), form.get('title_id'));
      item.body = pair(form.get('body_en'), form.get('body_id'));
      item.image = latest.photos.includes(form.get('image')) ? form.get('image') : '';
      item.layout = form.get('layout') === 'stack' ? 'stack' : 'split';
      item.enabled = form.has('enabled');
      if (collection !== 'articles' && form.has('video')) {
        const selected = form.get('video');
        if (selected && !latest.videos.some(video => video.id === selected))
          return send(400, 'Video sudah tidak ada di pustaka. Muat ulang editor dan pilih lagi.');
        item.video = selected;
      }
      if (item.type === 'content') item.page = Object.hasOwn(editablePages, form.get('page')) ? form.get('page') : 'about';
      if (collection === 'products' && form.has('specs_id')) {
        item.details = readProductFields(form, latest.photos);
        if (!item.details.info.id.trim() || !item.details.info.en.trim())
          return send(422, 'Isi Informasi detail dalam Bahasa Indonesia dan English.');
      }
    } else if (item && action === 'remove') items.splice(index, 1);
    else if (item && ['up', 'down'].includes(action)) {
      const target = index + (action === 'up' ? -1 : 1);
      if (items[target]) [items[index], items[target]] = [items[target], items[index]];
    } else if (action !== 'publish') return send(400, 'Perubahan tidak valid.');
    if (publishing) {
      const incomplete = latest.products.find(product => product.enabled &&
        (!product.details?.info?.id?.trim() || !product.details?.info?.en?.trim()));
      if (incomplete) return redirect('/admin?tab=products&status=' +
        encodeURIComponent('Lengkapi Informasi detail ID dan EN untuk ' + incomplete.title.id + '.'));
      latest.published = publication(latest);
      latest.publishedAt = new Date().toISOString();
    }
    await saveState(latest);
    if (action === 'deletePhoto' && /^[a-f0-9]{32}\.(jpeg|png|webp)$/.test(form.get('photo') ?? '')) await deleteMedia(form.get('photo'));
    const targetTab = ['sections', 'products', 'articles'].includes(collection) ? collection : action === 'deletePhoto' ? 'photos' : ['features', 'emails'].includes(action) ? 'features' : action.startsWith('reset-') ? 'branding' : form.get('tab') || 'dashboard';
    return redirect('/admin?tab=' + encodeURIComponent(targetTab) + '&status=' + encodeURIComponent(publishing ? 'Perubahan sudah terbit.' : 'Perubahan draf disimpan.'));
  } catch (error) {
    if (error instanceof WriteConflict && !res.headersSent) return send(409, 'Data berubah di sesi lain. Muat ulang halaman sebelum menyimpan.');
    console.error(error.code ?? error.name);
    if (!res.headersSent && !res.destroyed) send(500, 'Permintaan tidak dapat diproses.');
  }
}
