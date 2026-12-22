import { createContext, useContext } from 'react';
export const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);
// The session lives in an httpOnly cookie set by the server; JavaScript never sees or stores the token.
export async function api(path, { method = 'GET', body } = {}) {
  const r = await fetch('/api' + path, {
    method, credentials: 'same-origin', body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Request failed');
  return d;
}
// Phone photos are often 5-10 MB; resize to max 1600px JPEG so uploads are fast and fit the host's request limit.
async function shrink(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 700 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
    return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
  } catch { return file; }
}
export async function upload(file) {
  const fd = new FormData(); fd.append('image', await shrink(file));
  const r = await fetch('/api/upload', { method: 'POST', credentials: 'same-origin', body: fd });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Request failed');
  return d.url;
}
export async function downloadMyData() {
  const r = await fetch('/api/me/export', { credentials: 'same-origin' });
  if (!r.ok) throw new Error('Request failed');
  const url = URL.createObjectURL(await r.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: 'findit-my-data.json' });
  a.click(); URL.revokeObjectURL(url);
}
