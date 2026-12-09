// --- Upload Foto ---
const form = document.querySelector('#upload');
if (form) {
  const status = document.querySelector('#upload-status');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const file = document.querySelector('#photo').files[0];
    if (!file || file.size > 5 * 1024 * 1024) {
      status.textContent = 'Pilih foto berukuran maksimal 5 MB.';
      return;
    }
    try {
      status.textContent = 'Mengunggah foto…';
      const response = await fetch('/admin/upload', { method: 'POST', headers: { 'X-NB-Upload': '1' }, body: file });
      if (!response.ok) throw new Error('Upload gagal. Periksa format foto dan sesi login.');
      location.assign('/admin?tab=photos&status=Foto%20ditambahkan');
    } catch (error) {
      status.textContent = error.message;
    }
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
    remove:     'Hapus item ini dari draf? Tindakan ini tidak bisa dibatalkan.',
    deletePhoto:'Hapus foto ini? Pastikan tidak dipakai di draf atau website publik.'
  };
  if (messages[action] && !confirm(messages[action])) {
    event.preventDefault();
  }
});

// --- Peringatan Perubahan Belum Disimpan ---
const editorForms = document.querySelectorAll('form.editor');
let dirty = false;
for (const form of editorForms) {
  form.addEventListener('input',  () => { dirty = true; });
  form.addEventListener('change', () => { dirty = true; });
  form.addEventListener('submit', () => { dirty = false; });
}
window.addEventListener('beforeunload', event => {
  if (dirty) { event.preventDefault(); event.returnValue = ''; }
});const videoForm = document.querySelector('#video-upload');
if (videoForm) {
  videoForm.addEventListener('submit', async event => {
    event.preventDefault();
    const file = videoForm.elements.video.files[0];
    const label = videoForm.elements.label.value.trim();
    const status = videoForm.querySelector('[role="status"]');
    if (!label || !file || file.size > 25 * 1024 * 1024) {
      status.textContent = 'Isi nama dan pilih video maksimal 25 MB.';
      return;
    }
    const button = videoForm.querySelector('button');
    button.disabled = true;
    status.textContent = 'Mengunggah video...';
    try {
      const response = await fetch('/admin/upload-video?label=' + encodeURIComponent(label), {
        method: 'POST', headers: { 'X-NB-Upload': '1' }, body: file
      });
      if (!response.ok) throw new Error(await response.text());
      location.assign('/admin?tab=videos&status=' + encodeURIComponent('Video diunggah.'));
    } catch (error) {
      status.textContent = error.message;
      button.disabled = false;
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
      const response = await fetch('/admin/upload?brand=' + encodeURIComponent(upload.dataset.brandUpload), {
        method: 'POST', headers: { 'X-NB-Upload': '1' }, body: file
      });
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

