const API = 'https://findit-server-3gg9.onrender.com';

export async function api(path, options = {}) {
  const r = await fetch(API + '/api' + path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || 'فشل الطلب');
  return j;
}

export async function apiForm(path, formData, method = 'POST') {
  const r = await fetch(API + '/api' + path, { method, credentials: 'include', body: formData });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || 'فشل الطلب');
  return j;
}

export async function uploadImages(files) {
  const fd = new FormData();
  [...files].forEach((f) => fd.append('images', f));
  const r = await fetch(API + '/api/upload', { method: 'POST', credentials: 'include', body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || 'فشل الرفع');
  return j.files;
}

export async function downloadMyData() {
  const r = await fetch(API + '/api/me/export', { credentials: 'include' });
  if (!r.ok) throw new Error('تعذر التصدير');
  const blob = await r.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'my-data.json';
  a.click();
  URL.revokeObjectURL(url);
}