import { esc, image, button, page, format } from './html.mjs';
import { companyPages, illustrativePhotos, productPage, shippingPartners } from './catalog.mjs';
import { renderFeatures } from './features.mjs';
import { inquirySection } from './inquiry.mjs';
import { videoPlayer } from './video.mjs';
import { extraMedia } from './item-media.mjs';
import { brandContent, favicon } from './branding.mjs';

const brand = 'NB Coconut Charcoal Indonesia';
const domain = 'nbcoconutcharcoalindonesia.com';
const wa = 'https://wa.me/6281932592897';
const arrow = '<span aria-hidden="true">↗</span>';
const whatsappIcon = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/><path fill="currentColor" d="M9 7.5c-.35-.05-.67.04-.9.3-.64.7-.77 1.54-.37 2.55.88 2.2 3.2 4.5 5.43 5.3 1.12.4 2.1.14 2.64-.46.28-.31.43-.9.35-1.02-.08-.12-.27-.22-.54-.36l-1.64-.8c-.23-.11-.42-.12-.56.07l-.7.83c-.13.16-.28.18-.52.05-1.52-.76-2.55-1.71-3.26-3.1-.08-.16-.08-.31.04-.45l.6-.7c.11-.14.14-.29.06-.47L9.42 7.8c-.09-.2-.22-.26-.42-.3Z"/></svg>';

export function publicPage(lang, data, slug = '', preview = false, options = {}) {
  const t = (en, id) => lang === 'id' ? id : en;
  const base = preview ? '/preview/' : '/';
  const prefix = base + lang;
  const brandMark = brandContent(data.branding);
  const additions = renderFeatures(data, lang, prefix);
  const entry = options.article ? data.articles.find(item => item.id === options.article && item.enabled) : null;
  const product = options.product ? data.products.find(item => item.id === options.product && item.enabled) : null;
  const detail = entry?.id ?? product?.id ?? options.company;
  const suffix = (slug ? '/' + slug : '') + (detail ? '/' + encodeURIComponent(detail) : '');
  const links = [
    ['', t('Home', 'Beranda')], ['products', t('Products', 'Produk')],
    ['about', t('Company', 'Perusahaan')], ['export', t('Export', 'Ekspor')], ['news', t('Articles', 'Artikel')], ['contact', t('Contact', 'Kontak')]
  ];
  const byPage = (item, key) => item.type === 'content' ? (item.page ?? 'about') === key :
    item.type === (key || 'hero');
  const enabled = data.sections.filter(item => item.enabled);
  const visible = enabled.filter(item => byPage(item, options.company || slug));
  const catalog = enabled.find(item => byPage(item, 'products'));
  const pageName = links.find(([key]) => key === slug)[1];
  const title = entry?.title[lang] ?? product?.title[lang] ?? visible[0]?.title[lang] ?? pageName;
  const lead = entry?.body[lang]?.split('\n')[0] ?? product?.body[lang] ?? visible[0]?.body[lang] ?? '';
  const nav = links.map(([key, label]) =>
    '<a href="' + prefix + (key ? '/' + key : '') + '"' +
    (key === slug ? ' aria-current="page"' : '') + '>' + label + '</a>').join('');
  const companyLinks = Object.entries(companyPages).filter(([key]) => enabled.some(item => item.page === key));
  const companyMenu = companyLinks.map(([key, labels]) => [prefix + '/about/' + key, t(...labels)]);
  const companyRelated = slug === 'about' && companyLinks.length ? '<nav class="wrap section company-pages" aria-label="' +
    t('Company information', 'Informasi perusahaan') + '"><div class="section-head"><div>' +
    format('h2', t('Explore the company', 'Informasi perusahaan lainnya')) + '</div></div><div class="sourcing-grid">' +
    [[prefix + '/about', t('Company profile', 'Profil perusahaan')], ...companyMenu]
      .filter(([href]) => href !== prefix + suffix).map(([href, label]) =>
        '<a class="sourcing-card" href="' + href + '">' + esc(label) + arrow + '</a>').join('') + '</div></nav>' : '';
  const strengths = enabled.filter(item => item.type === 'content' && item.page === 'why');
  const why = strengths.length ? '<section class="wrap section why-section"><div class="section-head"><div>' +
    format('h2', t('Why choose us', 'Mengapa memilih kami')) + '</div></div><div class="sourcing-grid">' +
    strengths.map(item => '<article class="sourcing-card"><div>' + format('h3', item.title[lang]) +
      format('p', item.body[lang]) + videoPlayer(item.video, item.title[lang], item.image) + extraMedia(item, item.title[lang]) + '</div></article>').join('') + '</div></section>' : '';


  const menuItems = {
    products: [[prefix + '/products', t('All briquettes', 'Semua briket')],
      ...(catalog ? [[prefix + '#catalog', t('Product preview', 'Preview produk')]] : [])],
    about: [[prefix + '/about', t('Company profile', 'Profil perusahaan')], ...companyMenu,
      ...(enabled.some(item => byPage(item, 'about')) ? [[prefix + '#company', t('Company overview', 'Ringkasan perusahaan')]] : [])],
    export: [[prefix + '/export', t('Export information', 'Informasi ekspor')],
      ...(enabled.some(item => byPage(item, 'export')) ? [[prefix + '#packaging', t('Packaging', 'Kemasan')],
        [prefix + '/export#export-guide', t('Quote checklist', 'Persiapan penawaran')]] : [])]
  };
  const headerNav = links.map(([key, label]) => {
    if (!menuItems[key]) return '<a href="' + prefix + (key ? '/' + key : '') + '"' +
      (key === slug ? ' aria-current="page"' : '') + '>' + label + '</a>';
    return '<details class="nav-disclosure"><summary' + (key === slug ? ' data-current' : '') + '>' + label +
      '<span class="nav-chevron" aria-hidden="true"></span></summary><div class="nav-flyout">' +
      menuItems[key].map(([href, name]) => '<a href="' + href + '"' +
        (href === prefix + suffix ? ' aria-current="page"' : '') + '>' + name + '</a>').join('') + '</div></details>';
  }).join('');
  const profile = '<a class="profile-link" href="/admin" aria-label="Login" title="Login"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="3.2"/><path d="M5 20v-1.3a7 7 0 0 1 14 0V20"/></svg></a>';

  const flags = {
    en: '<svg viewBox="0 0 60 36" aria-hidden="true"><path fill="#15305c" d="M0 0h60v36H0z"/><path stroke="#fff" stroke-width="7" d="m0 0 60 36m0-36L0 36"/><path stroke="#c82132" stroke-width="2.5" d="m0 0 60 36m0-36L0 36"/><path stroke="#fff" stroke-width="12" d="M30 0v36M0 18h60"/><path stroke="#c82132" stroke-width="7" d="M30 0v36M0 18h60"/></svg>',
    id: '<svg viewBox="0 0 60 36" aria-hidden="true"><path fill="#fff" d="M0 0h60v36H0z"/><path fill="#e70011" d="M0 0h60v18H0z"/></svg>'
  };
  const languages = ['en', 'id'].map(code => '<a href="' + base + code + suffix + '" lang="' + code +
    '" hreflang="' + code + '" aria-label="' + (code === 'en' ? 'English' : 'Bahasa Indonesia') + '"' +
    (code === lang ? ' aria-current="true"' : '') + '>' + flags[code] + '<span>' + code.toUpperCase() + '</span></a>').join('');
  const navigation = '<nav class="main-nav" aria-label="' + t('Main navigation', 'Navigasi utama') + '">' + headerNav + '</nav>';
  const mobileMenu = '<details class="mobile-menu"><summary aria-label="' + t('Main menu', 'Menu utama') +
    '"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></summary>' +
    navigation + '</details>';

  const products = data.products.filter(item => item.enabled);
  const productQuote = item => wa + '?text=' + encodeURIComponent(t('Hello, I would like to ask about ', 'Halo, saya ingin bertanya tentang ') + item.title[lang]);
  function gallery(heading, label, body, anchor = '') {
    const cards = products.map(item => {
      const name = item.title[lang];
      return '<article class="card">' +
        (item.video ? videoPlayer(item.video, name, item.image) : item.image ? '<div class="product-photo">' + image(item.image, name) + '</div>' : '') +
        '<div class="card-copy">' + format('h3', name) + format('p', item.body[lang]) +
        button(prefix + '/products/' + encodeURIComponent(item.id), t('View product details', 'Lihat detail produk'), 'outline') + '</div></article>';
    }).join('');
    return '<section' + (anchor ? ' id="' + anchor + '"' : '') + ' class="wrap section catalog-section" data-motion="' + (additions.settings.autoplay ? 'on' : 'off') + '" data-interval="' + additions.settings.interval + '"><div class="section-head"><div>' +
      format(heading, label) + format('p', body) + '</div>' +
      '</div>' +
      (cards ? '<div class="rail" tabindex="0" role="region" aria-label="' + t('Briquette catalog', 'Katalog briket') + '">' + cards + '</div>' : '') + '</section>';
  }

  function sectionMedia(item) {
    const label = item.title[lang];
    const media = videoPlayer(item.video, label, item.image) + extraMedia(item, label);
    return media ? '<div class="wrap section-media">' + media + '</div>' : '';
  }

  function heroMedia(item, index) {
    const slides = [...new Set([item.image, ...(additions.settings.heroPhotos ?? ['9.jpeg', '12.jpeg'])].filter(Boolean))];
    return slides.length ? '<div class="hero-backdrop" aria-hidden="true">' + slides.map((photo, i) => i === 0 ?
      '<div class="hero-slide is-current">' + image(photo, '', index === 0) + '</div>' :
      '<div class="hero-slide"><img alt="" decoding="async" data-src="/photo/' + encodeURIComponent(photo) + '"></div>').join('') +
      '</div>' : '';
  }


  function section(item, index) {
    const heading = index === 0 ? 'h1' : 'h2';
    const name = item.title[lang];
    const body = item.body[lang];
    const copy = '<div class="copy-block">' + format(heading, name) + format('p', body) + '</div>';
    if (item.type === 'hero') {

      return '<section class="hero" data-hero-carousel>' + heroMedia(item, index) +
        '<div class="wrap hero-inner"><div class="hero-copy">' + copy + '<div class="actions">' +
        button(prefix + '/products', t('Explore products', 'Lihat produk'), 'primary') +
        button(prefix + '/contact', t('Request a quote', 'Minta penawaran'), 'outline') + '</div></div></div>' + '</section>';
    }

    if (item.type === 'products') return gallery(heading, name, body);
    if (item.type === 'contact') {
      const emails = data.emails.map(email => '<a href="mailto:' + esc(email) + '" class="contact-link"><span>' + esc(email) + '</span>' + arrow + '</a>').join('');
      return '<section class="wrap section contact-page"><div class="contact-grid"><div>' + copy + '</div><div class="contact-list">' +
        emails + '<a href="' + wa + '" class="contact-link"><span>WhatsApp<br><strong>+62 819-3259-2897</strong></span>' + arrow + '</a></div></div></section>';
    }
    const illustration = illustrativePhotos[item.image];
    const caption = illustration ? format('figcaption', t(...illustration)) : item.image === '6.jpeg' ? format('figcaption', t('Packaging illustration', 'Ilustrasi kemasan')) : '';
    return '<section class="wrap section detail-section ' + (item.image ? esc(item.layout) : '') +
      '"><div>' + copy + (index === 0 ? button(prefix + '/contact', t('Discuss an order', 'Diskusikan pesanan'), 'outline') : '') + '</div>' +
      (item.image ? '<figure class="detail-photo">' + image(item.image, illustration ? t(...illustration) : item.image === '6.jpeg' ? t('Shisha briquette packaging illustration', 'Ilustrasi kemasan briket shisha') : name, index === 0) +
        caption + '</figure>' : '') + '</section>';
  }

  const panels = ['', 'products', 'contact', 'news'].includes(slug) ? '' :
    '<nav class="wrap page-links" aria-label="' + t('Related pages', 'Halaman terkait') + '">' +
    button(prefix + '/products', t('Browse the catalog', 'Lihat katalog'), 'outline') + '</nav>';
  const about = enabled.find(item => byPage(item, 'about'));
  const exporting = enabled.find(item => byPage(item, 'export'));
  const contact = enabled.find(item => byPage(item, 'contact'));

  function editorial(item, key, photo, kicker, photoAlt, action) {
    if (!item) return '';
    const file = item.image || photo;
    const picture = '<figure class="editorial-photo">' + image(file, photoAlt) +
      (file === '6.jpeg' ? format('figcaption', t('Packaging illustration', 'Ilustrasi kemasan')) : '') + '</figure>';
    const copy = '<div class="editorial-copy"><span class="section-kicker">' + kicker + '</span>' +
      format('h2', item.title[lang]) + format('p', item.body[lang]) +
      button(prefix + '/' + key, action, 'outline') + '</div>';
    if (key === 'about') return '<section class="wrap section editorial company-panel" id="company">' + picture + copy + '</section>' + sectionMedia(item);
    return '<section class="packaging-band" id="packaging"><div class="wrap section editorial packaging-panel">' +
      copy + picture + '</div></section>' + sectionMedia(item);
  }

  const topics = [
    [t('Product specifications', 'Spesifikasi produk'), t('Choose a shape and share your required dimensions or grade.', 'Pilih bentuk dan sampaikan ukuran atau grade yang dibutuhkan.'), prefix + '/products'],
    [t('MOQ and samples', 'Minimum order dan sampel'), t('Share your estimated quantity and ask about sample availability.', 'Sampaikan perkiraan volume dan tanyakan ketersediaan sampel.'), prefix + '/contact'],
    [t('Shipping terms', 'Ketentuan pengiriman'), t('Include the destination country or port when requesting a quote.', 'Cantumkan negara atau pelabuhan tujuan saat meminta penawaran.'), prefix + '/contact']
  ];
  const exportGuide = exporting ?
    '<section class="wrap section sourcing" id="export-guide">' +
    '<div class="section-head"><div>' + format('h2', t('Before you request a quote', 'Sebelum meminta penawaran')) + '</div></div>' +
    '<div class="sourcing-grid">' + topics.map(([name, body, href]) => '<a href="' + href + '" class="sourcing-card"><div>' +
      format('h3', name) + format('p', body) + '</div>' + arrow + '</a>').join('') + '</div></section>' : '';

  const inquiry = contact ?
    '<section class="inquiry-band" id="inquiry"><div class="wrap inquiry-inner"><div>' +
    format('h2', contact.title[lang]) + format('p', contact.body[lang]) + '</div><div class="actions">' +
    button(prefix + '/contact', t('Contact sales', 'Hubungi tim sales'), 'primary') + button(wa, 'WhatsApp', 'outline') +
    '</div></div></section>' : '';

  const steps = enabled.find(item => item.id === 'ordering-steps' && item.page === 'export');
  const journey = steps ? '<section class="wrap section buyer-journey"><div class="copy-block">' +
    format('h2', steps.title[lang]) +
    button(prefix + '/export', t('Open the export guide', 'Buka panduan ekspor'), 'outline') +
    '</div><div>' + format('p', steps.body[lang]) + videoPlayer(steps.video, steps.title[lang], steps.image) + extraMedia(steps, steps.title[lang]) + '</div></section>' : '';

  const questions = enabled.filter(item => item.type === 'content' && item.page === 'faq');
  const faq = questions.length ? '<section class="wrap section buyer-faq" id="faq"><div class="section-head"><div>' +
    format('h2', t('Frequently asked questions', 'Pertanyaan yang sering diajukan')) +
    '</div></div><div class="faq-list">' + questions.map(item =>
      '<details><summary>' + esc(item.title[lang]) + '</summary><div>' +
      format('p', item.body[lang]) + (item.image ? image(item.image, item.title[lang]) : '') +
      videoPlayer(item.video, item.title[lang], item.image) + extraMedia(item, item.title[lang]) + '</div></details>').join('') + '</div></section>' : '';


  const inquiryBlock = source => options.readOnly || options.staticSite ?
    '<section class="wrap section quick-inquiry" id="quick-inquiry"><div class="copy-block">' +
    format('h2', t('Talk to sales', 'Hubungi tim sales')) +
    format('p', t('Send your product, quantity and destination through WhatsApp.', 'Sampaikan produk, jumlah, dan tujuan pengiriman lewat WhatsApp.')) +
    '</div><div class="actions">' + button(wa, t('Chat on WhatsApp', 'Chat lewat WhatsApp'), 'primary') +
    '</div></section>' : inquirySection(lang, source, options.inquiry);

  const homeExtras = slug === '' ?
    editorial(about, 'about', '11.jpeg', t('Company profile', 'Profil perusahaan'),
      t('Glowing briquettes in several shapes', 'Briket menyala dalam beberapa bentuk'),
      t('About NB Coconut Charcoal', 'Kenali NB Coconut Charcoal')) + why +
    (catalog && products.length ? gallery('h2', catalog.title[lang], catalog.body[lang], 'catalog') + sectionMedia(catalog) : '') +
    editorial(exporting, 'export', '6.jpeg', t('Packaging', 'Kemasan'),
      t('Briquette packaging example', 'Contoh kemasan briket'),
      t('See export information', 'Lihat informasi ekspor')) + journey + exportGuide + faq + additions.news(true) + shippingPartners(additions.settings, lang) + inquiryBlock('') + additions.map() + inquiry + (contact ? sectionMedia(contact) : '') : slug === 'export' ? exportGuide + faq : slug === 'contact' ? inquiryBlock('contact') + additions.map() : '';

  const head = favicon(data.branding) + '<link rel="alternate" hreflang="en" href="https://' + domain + '/en' + suffix +
    '"><link rel="alternate" hreflang="id" href="https://' + domain + '/id' + suffix +
    '"><meta name="description" content="' + esc(lead || brand) + '">' +
    (preview || options.readOnly ? '<meta name="robots" content="noindex">' : '') + '<script src="/public.js" defer></script>';
  const label = t('Chat on WhatsApp', 'Chat lewat WhatsApp');

  return page(lang, title + ' | ' + brand,
    '<a class="skip-link" href="#main">' + t('Skip to content', 'Lewati ke konten') + '</a>' +
    '<header class="site-header"><div class="wrap nav"><a class="brand" aria-label="' + brand + '" href="' + prefix + '">' + brandMark +
    '</a>' + navigation + '<div class="header-tools"><nav class="language-nav" aria-label="' + t('Language', 'Bahasa') + '">' +
    languages + '</nav>' + (options.staticSite ? '' : profile) + mobileMenu + '</div></div></header>' +
    (preview ? '<div class="preview-bar"><div class="wrap">' + t('Draft preview', 'Pratinjau draf') +
    ' · <a href="/admin">' + t('Back to editor', 'Kembali ke editor') + '</a></div></div>' : '') +
    '<main id="main">' + (entry ? additions.articlePage(entry) : product ? productPage(product, lang, prefix, productQuote(product)) : slug === 'news' ? additions.news() : visible.length ? visible.map((item, index) => section(item, index) + sectionMedia(item)).join('') : '<div class="wrap section">' + format('h1', title) + '</div>') +
    homeExtras + companyRelated + panels + '</main><footer class="site-footer">' + additions.footer() + '<div class="wrap footer-inner"><a class="brand" aria-label="' + brand +
    '" href="' + prefix + '">' + brandMark + '</a><nav aria-label="' + t('Footer', 'Bagian bawah') + '">' +
    nav + '</nav></div></footer><a class="floating" href="' + wa + '" aria-label="' + label + '">' + whatsappIcon + '<span>WhatsApp</span></a>', head);
}
