import type { UploadedFile } from './types';

// Set USE_MOCK to false to connect to Django backend at /api/files/, falls back to mock if offline
export const USE_MOCK = false;

const API_BASE = '/api';

// Mock database for offline fallback
let mockFiles: UploadedFile[] = [
  {
    id: 1,
    file: '/media/uploads/Bulutli_platformalar_taqqoslovi_AWS_Azure_Google_Cloud.pptx',
    original_name: 'Bulutli_platformalar_taqqoslovi.pptx',
    status: 'done',
    raw: [
      'Platform | Narx | Hudud | Qo\'llab-quvvatlash',
      'AWS | $0.05/soat | Global | 24/7',
      'Azure | $0.048/soat | Global | 24/7',
      'Google Cloud | $0.045/soat | Global | 24/7'
    ],
    columns: ['Platforma', 'Narx', 'Hudud', 'Qo\'llab-quvvatlash'],
    rows: [
      { 'Platforma': 'AWS', 'Narx': '$0.05/soat', 'Hudud': 'Global', 'Qo\'llab-quvvatlash': '24/7' },
      { 'Platforma': 'Azure', 'Narx': '$0.048/soat', 'Hudud': 'Global', 'Qo\'llab-quvvatlash': '24/7' },
      { 'Platforma': 'Google Cloud', 'Narx': '$0.045/soat', 'Hudud': 'Global', 'Qo\'llab-quvvatlash': '24/7' }
    ],
    created_at: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 2,
    file: '/media/uploads/Screenshot_From_2026-12-02_00-03-12.png',
    original_name: 'xodimlar_royxati.xlsx',
    status: 'done',
    raw: [
      'Ism Familiya, Lavozim, Telefon, Email',
      'Anvar Karimov, Meneger, +998901234567, anvar@gmail.com',
      'Malika Tursunova, Dasturchi, +998939876543, malika@mail.uz',
      'Javohirbek Toshmatov, Dizayner, , javohir@design.uz'
    ],
    columns: ['Ism Familiya', 'Lavozim', 'Telefon', 'Email'],
    rows: [
      { 'Ism Familiya': 'Anvar Karimov', 'Lavozim': 'Meneger', 'Telefon': '+998901234567', 'Email': 'anvar@gmail.com' },
      { 'Ism Familiya': 'Malika Tursunova', 'Lavozim': 'Dasturchi', 'Telefon': '+998939876543', 'Email': 'malika@mail.uz' },
      { 'Ism Familiya': 'Javohirbek Toshmatov', 'Lavozim': 'Dizayner', 'Telefon': '', 'Email': 'javohir@design.uz' }
    ],
    created_at: new Date(Date.now() - 86400000).toISOString()
  }
];

export async function fetchFiles(): Promise<UploadedFile[]> {
  if (USE_MOCK) {
    return [...mockFiles];
  }
  try {
    const res = await fetch(`${API_BASE}/files/`);
    if (!res.ok) throw new Error('Serverda xatolik yuz berdi');
    return await res.json();
  } catch (err) {
    console.warn('Backendga ulanib bo\'lmadi, mock ma\'lumotlar ishlatilmoqda:', err);
    return [...mockFiles];
  }
}

export async function fetchFileDetail(id: number): Promise<UploadedFile> {
  if (USE_MOCK) {
    const found = mockFiles.find(f => f.id === id);
    if (!found) throw new Error('Fayl topilmadi');
    return found;
  }
  try {
    const res = await fetch(`${API_BASE}/files/${id}/`);
    if (!res.ok) throw new Error('Faylni yuklab bo\'lmadi');
    return await res.json();
  } catch (err) {
    console.warn('Backend xatosi, mock ma\'lumot qaytarilmoqda:', err);
    const found = mockFiles.find(f => f.id === id);
    if (!found) throw new Error('Fayl topilmadi');
    return found;
  }
}

export async function uploadFile(file: File, onProgress?: (progress: number) => void): Promise<UploadedFile> {
  if (USE_MOCK) {
    if (onProgress) onProgress(50);
    await new Promise(r => setTimeout(r, 1000));
    if (onProgress) onProgress(100);

    const newObj: UploadedFile = {
      id: Date.now(),
      file: URL.createObjectURL(file),
      original_name: file.name,
      status: 'done',
      raw: [
        `Asl fayl nomi: ${file.name}`,
        'Ma\'lumot 1 | Qiymat A | Holat',
        'Namunaviy qator 1 | 150000 | Faol',
        'Namunaviy qator 2 | 230000 | Faol'
      ],
      columns: ['Ma\'lumot', 'Qiymat', 'Holat'],
      rows: [
        { 'Ma\'lumot': 'Namunaviy qator 1', 'Qiymat': '150000', 'Holat': 'Faol' },
        { 'Ma\'lumot': 'Namunaviy qator 2', 'Qiymat': '230000', 'Holat': 'Faol' }
      ],
      created_at: new Date().toISOString()
    };
    mockFiles.unshift(newObj);
    return newObj;
  }

  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/files/`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.detail || 'Faylni yuklashda xatolik yuz berdi');
  }

  return await res.json();
}

export async function updateFile(id: number, data: Partial<UploadedFile>): Promise<UploadedFile> {
  if (USE_MOCK) {
    const found = mockFiles.find(f => f.id === id);
    if (!found) throw new Error('Fayl topilmadi');
    Object.assign(found, data);
    return found;
  }
  try {
    const res = await fetch(`${API_BASE}/files/${id}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Faylni yangilashda xatolik');
    return await res.json();
  } catch (err) {
    console.warn('Backend PATCH xatosi, mock ishlatilmoqda:', err);
    const found = mockFiles.find(f => f.id === id);
    if (!found) throw new Error('Fayl topilmadi');
    Object.assign(found, data);
    return found;
  }
}

export async function sendAiInstruction(id: number, text: string): Promise<{ answer: string; rows: Record<string, any>[] }> {
  if (USE_MOCK) {
    await new Promise(r => setTimeout(r, 1000));
    const found = mockFiles.find(f => f.id === id);
    let answer = `Sizning "${text}" ko'rsatmangiz bajarildi va jadval yangilandi.`;
    const rows = found ? JSON.parse(JSON.stringify(found.rows)) : [];

    const lower = text.toLowerCase();
    if (lower.includes('telefon') || lower.includes('raqam') || lower.includes('+998')) {
      rows.forEach((row: any) => {
        Object.keys(row).forEach(k => {
          if (k.toLowerCase().includes('telefon') || k.toLowerCase().includes('phone')) {
            let val = String(row[k] || '').trim();
            if (val && !val.startsWith('+')) {
              val = '+998' + val.replace(/\D/g, '');
              row[k] = val;
            }
          }
        });
      });
      answer = 'Barcha telefon raqamlar +998 formatiga o\'tkazildi va jadval yangilandi.';
    } else if (lower.includes('bosh') || lower.includes('tol') || lower.includes('to\'ldir')) {
      rows.forEach((row: any) => {
        Object.keys(row).forEach(k => {
          if (!row[k] || row[k] === '') {
            row[k] = 'Noma\'lum';
          }
        });
      });
      answer = 'Barcha bo\'sh katakchalar "Noma\'lum" qiymati bilan to\'ldirildi.';
    }

    if (found) {
      found.rows = rows;
    }
    return { answer, rows };
  }

  try {
    const res = await fetch(`${API_BASE}/files/${id}/ai/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error('AI yordamchidan javob olib bo\'lmadi');
    return await res.json();
  } catch (err) {
    console.warn('Backend AI xatosi, mock ishlatilmoqda:', err);
    return sendAiInstruction(id, text);
  }
}

export function getExportUrl(id: number, format: 'xlsx' | 'csv' | 'json' | 'pdf'): string {
  return `${API_BASE}/files/${id}/export/?format=${format}`;
}
