export { esc, image, button, page, format };
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const image = (name, alt, priority = false) => name ? '<img src="/photo/' + encodeURIComponent(name) + '" alt="' + esc(alt) + '" ' + (priority ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">' : '';
const button = (url, label, cls = '') => '<a class="button ' + cls + '" href="' + esc(url) + '">' + esc(label) + '</a>';

const page = (lang, title, content, head = '') => '<!doctype html><html lang="' + lang + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(title) + '</title><link rel="stylesheet" href="/style.css">' + head + '</head><body>' + content + '</body></html>';
const format = (tag, text) => '<' + tag + '>' + esc(text) + '</' + tag + '>';
