import { esc, format } from './html.mjs';

const emailPattern = /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/;
export function inquiryFields(form) {
  return Object.fromEntries(['name', 'email', 'phone', 'location', 'message'].map(key => [key, (form.get(key) ?? '').trim()]));
}

const phoneForCall = value => (value ?? '').replace(/[^+\d]/g, '');

export function validInquiry({ name, email, phone, location, message }) {
  const validPhone = typeof phone === 'string' && /^\+?[\d ()-]+$/.test(phone) &&
    /^\+?\d{7,15}$/.test(phoneForCall(phone)) && phone.length <= 32;
  return validPhone && name.length > 0 && name.length <= 100 && email.length <= 254 && emailPattern.test(email) &&
    location.length > 0 && location.length <= 150 && message.length > 0 && message.length <= 3000;
}

export function inquirySection(lang, source, state = {}) {
  const t = (en, id) => lang === 'id' ? id : en;
  const values = state.values ?? {};
  const field = (key, label, max, attrs = '') => '<label>' + label + '<input name="' + key + '" maxlength="' + max +
    '" value="' + esc(values[key]) + '" required ' + attrs + '></label>';
  const status = state.status === 'sent' ?
    '<p class="inquiry-status" role="status">' + t('Your inquiry was received by the sales team.', 'Ajuan Anda sudah masuk ke kotak masuk tim sales.') + '</p>' :
    state.status === 'invalid' ? '<p class="inquiry-status inquiry-error" role="alert">' +
    t('Complete all fields and check your email address and phone number.', 'Lengkapi semua kolom, lalu periksa alamat email dan nomor HP Anda.') + '</p>' : '';
  return '<section class="wrap section quick-inquiry" id="quick-inquiry"><div class="copy-block">' +
    format('h2', t('Send a quick inquiry', 'Kirim ajuan cepat')) +
    format('p', t('Tell us what you need and where the order will go. The sales team can reply using the contact details you provide.',
      'Ceritakan kebutuhan Anda dan lokasi tujuannya. Tim sales dapat menghubungi Anda melalui email atau nomor HP yang Anda cantumkan.')) +
    '</div><form method="post" action="/' + lang + '/inquiry" class="inquiry-form">' +
    '<input type="hidden" name="source" value="' + source + '">' + status +
    '<div class="edit-grid">' +
    field('name', t('Name', 'Nama'), 100, 'autocomplete="name"') +
    field('email', 'Email', 254, 'type="email" autocomplete="email"') +
    field('phone', t('Phone number', 'Nomor HP'), 32, 'type="tel" autocomplete="tel" inputmode="tel"') +
    field('location', t('Location', 'Lokasi'), 150, 'autocomplete="address-level2"') + '</div>' +
    '<label>' + t('Inquiry', 'Isi ajuan') + '<textarea name="message" maxlength="3000" rows="5" required>' +
    esc(values.message) + '</textarea></label>' +
    '<div hidden><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
    '<button type="submit">' + t('Send inquiry', 'Kirim ajuan') + '</button></form></section>';
}

export function inbox(items) {
  if (!items.length) return '<p>Belum ada ajuan dari website.</p>';
  return items.slice().reverse().map(item => {
    const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
      .format(new Date(item.createdAt));
    const phone = phoneForCall(item.phone);
    return '<details class="editor-card inbox-item"><summary><span class="editor-card-title">' +
      esc(item.name) + ' · ' + esc(item.location) + '</span>' +
      (!item.read ? '<span class="badge badge-warn">Baru</span>' : '') + '</summary><div class="inbox-detail">' +
      '<p>' + esc(date) + ' WIB · <a href="mailto:' + esc(item.email) + '">' + esc(item.email) + '</a></p>' +
      (phone ? '<p>Nomor HP · <a href="tel:' + esc(phone) + '">' + esc(item.phone) + '</a></p>' : '') +
      format('p', item.message) + '<div class="actions"><a class="button outline" href="mailto:' + esc(item.email) + '">Balas email</a>' +
      (!item.read ? '<form method="post"><input type="hidden" name="id" value="' + esc(item.id) +
        '"><button type="submit" name="action" value="read-inquiry">Tandai dibaca</button></form>' : '') +
      '</div></div></details>';
  }).join('');
}


