async function uploadAsset(endpoint, file, status, progress) {
  const headers = { 'X-NB-Upload': '1', 'Content-Type': 'application/octet-stream' };
  const partSize = 3 * 1024 * 1024;
  function show(sent) {
    const percent = Math.min(100, Math.floor(sent / file.size * 100));
    if (progress) progress.value = percent;
    status.textContent = percent === 100 ? 'Transfer selesai. Menyimpan file…' : 'Mengunggah… ' + percent + '%';
  }
  function post(url, payload, offset = 0) {
    if (!progress) return fetch(url, { method: 'POST', headers, body: payload });
    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open('POST', url);
      for (const [key, value] of Object.entries(headers)) request.setRequestHeader(key, value);
      request.timeout = 120000;
      request.upload.onprogress = event => show(offset + event.loaded);
      request.upload.onload = () => show(offset + payload.size);
      request.onload = () => resolve({ ok: request.status >= 200 && request.status < 300, text: async () => request.responseText });
      request.onerror = request.ontimeout = request.onabort = () => reject(new Error('Koneksi unggah terputus. Coba lagi.'));
      request.send(payload);
    });
  }
  show(0);
  if (document.querySelector('.admin')?.dataset.cloudUpload !== 'true' || file.size <= partSize) return post(endpoint, file);

  const id = crypto.randomUUID().replace(/-/g, '');
  const count = Math.ceil(file.size / partSize);
  for (let index = 0; index < count; index++) {
    const offset = index * partSize;
    const part = file.slice(offset, offset + partSize);
    const response = await post('/admin/upload-part?id=' + id + '&index=' + index, part, offset);
    if (!response.ok) throw new Error(await response.text());
  }
  show(file.size);
  const final = new URL(endpoint, location.origin);
  final.searchParams.set('upload', id);
  final.searchParams.set('count', count);
  return fetch(final, { method: 'POST', headers });
}

function initializePhotoCrop(photoForm) {
  if (!photoForm) return;
  const status = photoForm.querySelector('[role="status"]');
  const picker = photoForm.querySelector('#photo');
  const crop = photoForm.querySelector('.photo-crop');
  const canvas = crop?.querySelector('canvas');
  const output = crop?.querySelector('output');
  const confirmation = photoForm.querySelector('[data-crop-upload]');
  const { ratio, zoom, cropX, cropY } = photoForm.elements;
  if (![status, picker, crop, canvas, output, confirmation, ratio, zoom, cropX, cropY].every(Boolean)) {
    if (status) status.textContent = 'Editor foto tidak lengkap. Muat ulang halaman.';
    return;
  }
  const ratios = { hero: 16 / 9, mobile: 9 / 16, product: 4 / 3, square: 1 };
  let source;
  let selection = 0;
  let rectangle;

  async function loadPhoto(file) {
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const signature = String.fromCharCode(...bytes);
    const type = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 ? 'image/jpeg' :
      signature.startsWith('\x89PNG\r\n\x1a\n') ? 'image/png' :
      signature.startsWith('RIFF') && signature.slice(8) === 'WEBP' ? 'image/webp' : '';
    if (!type) throw new Error('Isi file bukan JPEG, PNG, atau WebP.');
    const blob = file.type === type ? file : file.slice(0, file.size, type);
    if ('createImageBitmap' in window) {
      try { return await createImageBitmap(blob); } catch { /* Try the browser image loader. */ }
    }
    const loadImage = url => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = url;
    });
    const url = URL.createObjectURL(blob);
    try {
      return await loadImage(url);
    } catch {
      try {
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        return await loadImage(data);
      } catch {
        throw new Error('Browser tidak dapat membaca isi foto ini. Coba buka file aslinya atau ekspor ulang.');
      }
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function draw(target, width, height) {
    target.width = width;
    target.height = height;
    const context = target.getContext('2d');
    if (!context) throw new Error('Browser tidak dapat menampilkan pratinjau crop.');
    context.drawImage(source, ...rectangle, 0, 0, width, height);
  }

  function updateCrop() {
    if (!source) return;
    const w = source.naturalWidth ?? source.width;
    const h = source.naturalHeight ?? source.height;
    const aspect = ratios[ratio.value] ?? w / h;
    const width = Math.min(w, h * aspect) / Number(zoom.value);
    const height = width / aspect;
    const x = (w - width) * Number(cropX.value) / 100;
    const y = (h - height) * Number(cropY.value) / 100;
    rectangle = [x, y, width, height];
    const scale = Math.min(1, 1920 / Math.max(width, height));
    const size = [width, height].map(value => Math.max(1, Math.round(value * scale)));
    const previewScale = Math.min(1, 480 / Math.max(...size));
    draw(canvas, ...size.map(value => Math.max(1, Math.round(value * previewScale))));
    output.value = size.join(' × ') + ' piksel';
    return size;
  }

  function showCrop() {
    try {
      updateCrop();
    } catch {
      status.textContent = 'Foto berhasil dibuka, tetapi pratinjau crop gagal dibuat.';
      confirmation.hidden = true;
      confirmation.disabled = true;
      return;
    }
    status.textContent = '';
    crop.hidden = false;
    confirmation.hidden = false;
    confirmation.disabled = false;
  }
  crop.addEventListener('input', showCrop);
  picker.addEventListener('change', async () => {
    const current = ++selection;
    const file = picker.files[0];
    source?.close?.();
    source = null;
    crop.hidden = true;
    confirmation.hidden = true;
    confirmation.disabled = true;
    status.textContent = '';
    if (!file) return;
    zoom.value = '1';
    cropX.value = cropY.value = '50';
    status.textContent = 'Membuka foto…';
    try {
      const image = await loadPhoto(file);
      if (current !== selection) { image.close?.(); return; }
      source = image;
      showCrop();
    } catch (error) {
      if (current === selection) status.textContent = error.message || 'Foto gagal dibaca.';
    }
  });
  photoForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!source || confirmation.disabled) return;
    confirmation.disabled = picker.disabled = crop.disabled = true;
    status.textContent = 'Menyiapkan foto…';
    try {
      const finalCanvas = document.createElement('canvas');
      draw(finalCanvas, ...updateCrop());
      const file = await new Promise(resolve => finalCanvas.toBlob(resolve, 'image/webp', .88));
      if (!file || file.size > 5 * 1024 * 1024) throw new Error('Foto terlalu besar. Coba potong lebih rapat.');
      const response = await uploadAsset('/admin/upload', file, status);
      if (!response.ok) throw new Error(await response.text());
      location.assign('/admin?tab=photos&status=Foto%20ditambahkan');
    } catch (error) {
      status.textContent = error.message;
      confirmation.disabled = picker.disabled = crop.disabled = false;
    }
  });
}

initializePhotoCrop(document.querySelector('#upload'));

for (const editor of document.querySelectorAll('.extra-media-editor')) {
  const rows = editor.querySelector('[data-media-rows]');
  const template = editor.querySelector('template');
  const add = editor.querySelector('[data-add-media]');
  const updateLimit = () => { add.disabled = rows.children.length >= 20; };
  updateLimit();
  add.addEventListener('click', () => {
    const row = template.content.firstElementChild.cloneNode(true);
    rows.append(row);
    row.querySelector('select').focus();
    updateLimit();
  });
  rows.addEventListener('click', event => {
    const button = event.target.closest('[data-remove-media]');
    if (!button) return;
    button.closest('.media-row').remove();
    editor.dispatchEvent(new Event('change', { bubbles: true }));
    updateLimit();
    add.focus();
  });
}

// --- Toast Auto-hide ---
for (const toast of document.querySelectorAll('.toast[data-auto-hide]')) {
  const hide = () => { toast.classList.add('is-hiding'); setTimeout(() => toast.remove(), 300); };
  toast.querySelector('.toast-close')?.addEventListener('click', hide);
  setTimeout(hide, Number(toast.dataset.autoHide));
}

// --- Konfirmasi Aksi Destruktif ---
document.addEventListener('click', event => {
  const button = event.target.closest('button[name="action"]');
  if (!button) return;
  const action = button.value;
  const messages = {
    publish:    'Publikasikan draf sekarang? Perubahan akan langsung tampil di website publik.',
    'save-publish': 'Simpan perubahan ini dan publikasikan semua draf yang tersimpan?',
    remove:     'Hapus item ini dari draf? Tindakan ini tidak bisa dibatalkan.',
    deletePhoto:'Hapus foto ini? Pastikan tidak dipakai di draf atau website publik.'
  };
  if (action === 'publish' && dirtyForms.size) {
    event.preventDefault();
    alert('Masih ada perubahan di formulir terbuka. Simpan perubahan itu sebelum memublikasikan draf.');
  } else if (messages[action] && !confirm(messages[action])) {
    event.preventDefault();
  }
});

// --- Peringatan Perubahan Belum Disimpan ---
const dirtyForms = new Set();
for (const form of document.querySelectorAll('form.editor')) {
  form.addEventListener('input', () => dirtyForms.add(form));
  form.addEventListener('change', () => dirtyForms.add(form));
  form.addEventListener('submit', () => dirtyForms.delete(form));
}
window.addEventListener('beforeunload', event => {
  if (dirtyForms.size) { event.preventDefault(); event.returnValue = ''; }
});

const videoForm = document.querySelector('#video-upload');
if (videoForm) {
  videoForm.addEventListener('submit', async event => {
    event.preventDefault();
    const file = videoForm.elements.video.files[0];
    const label = videoForm.elements.label.value.trim();
    const status = videoForm.querySelector('[role="status"]');
    if (!label || !file?.size || file.size > 25 * 1024 * 1024) {
      status.textContent = 'Isi nama dan pilih video maksimal 25 MB.';
      return;
    }
    const button = videoForm.querySelector('button');
    const progress = videoForm.querySelector('progress');
    progress.hidden = false;
    button.disabled = videoForm.elements.video.disabled = videoForm.elements.label.disabled = true;
    try {
      const response = await uploadAsset('/admin/upload-video?label=' + encodeURIComponent(label), file, status, progress);
      if (!response.ok) throw new Error(await response.text());
      location.assign('/admin?tab=videos&status=' + encodeURIComponent('Video diunggah.'));
    } catch (error) {
      status.textContent = error.message;
      progress.hidden = true;
      button.disabled = videoForm.elements.video.disabled = videoForm.elements.label.disabled = false;
    }
  });
}

for (const upload of document.querySelectorAll('[data-brand-upload]')) {
  upload.addEventListener('submit', async event => {
    event.preventDefault();
    const file = upload.elements.image.files[0];
    const output = upload.querySelector('[role="status"]');
    if (!file || file.size > 5 * 1024 * 1024) {
      output.textContent = 'Pilih gambar berukuran maksimal 5 MB.';
      return;
    }
    const button = upload.querySelector('button');
    button.disabled = true;
    output.textContent = 'Mengunggah gambar…';
    try {
      const response = await uploadAsset('/admin/upload?brand=' + encodeURIComponent(upload.dataset.brandUpload), file, output);
      if (!response.ok) throw new Error(await response.text());
      location.assign('/admin?tab=branding&status=' + encodeURIComponent('Identitas tersimpan di draf.'));
    } catch (error) {
      output.textContent = error.message;
      button.disabled = false;
    }
  });
}

const adminMenu = document.querySelector('.admin-menu-toggle');
if (adminMenu) {
  const sidebar = document.getElementById(adminMenu.getAttribute('aria-controls'));
  const openMenu = open => {
    sidebar.toggleAttribute('data-collapsed', !open);
    adminMenu.setAttribute('aria-expanded', String(open));
  };
  openMenu(false);
  adminMenu.hidden = false;
  adminMenu.addEventListener('click', () => openMenu(adminMenu.getAttribute('aria-expanded') !== 'true'));
  sidebar.addEventListener('keydown', event => {
    if (event.key === 'Escape' && adminMenu.getAttribute('aria-expanded') === 'true') {
      openMenu(false);
      adminMenu.focus();
    }
  });
}
