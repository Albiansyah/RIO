import { image, esc } from './html.mjs';
import { videoPlayer } from './video.mjs';

export function extraMedia(item, label) {
  const assets = item.media ?? [];
  if (!assets.length) return '';
  return '<div class="extra-media">' + assets.map(asset => asset.type === 'video' ?
    videoPlayer(asset.id, label) : '<figure>' + image(asset.id, label) + '</figure>').join('') + '</div>';
}

export function hasExtraMedia(item, type, id) {
  return (item.media ?? []).some(asset => asset.type === type && asset.id === id);
}

export function mediaFields(item, photos, videos) {
  const row = current => '<div class="media-row"><label>Foto atau video<select name="extra_media"><option value="">Pilih dari pustaka</option>' +
    '<optgroup label="Foto">' + photos.map(id => option('photo', id, id, current)).join('') + '</optgroup>' +
    '<optgroup label="Video">' + videos.map(video => option('video', video.id, video.label, current)).join('') +
    '</optgroup></select></label><button type="button" data-remove-media class="button outline icon-only" aria-label="Lepas media" title="Lepas media">×</button></div>';
  return '<fieldset class="extra-media-editor"><legend>Media tambahan</legend><p>Tambahkan foto dan video dari pustaka sesuai urutan tampil.</p>' +
    '<div data-media-rows>' + (item.media ?? []).map(row).join('') + '</div><template>' + row() +
    '</template><button type="button" class="button outline" data-add-media>Tambah media</button></fieldset>';
}

function option(type, id, label, current) {
  return '<option value="' + esc(type + ':' + id) + '"' + (current?.type === type && current.id === id ? ' selected' : '') +
    '>' + esc(label) + '</option>';
}

export function readExtraMedia(form, photos, videos) {
  const allowed = {
    photo: new Set(photos),
    video: new Set(videos.map(video => video.id))
  };
  const values = [...new Set(form.getAll('extra_media').filter(Boolean))];
  if (values.length > 20) return null;
  const items = values.map(value => {
    const [type, id, extra] = value.split(':');
    return !extra && Object.hasOwn(allowed, type) && allowed[type].has(id) ? { type, id } : null;
  });
  return items.includes(null) ? null : items;
}
