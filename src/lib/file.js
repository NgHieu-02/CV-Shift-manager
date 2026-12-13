// Downloads: CSV (with BOM so Excel reads Japanese correctly) and JSON backups.

export function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function downloadCSV(name, rows) {
  const cell = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
  download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), name);
}

export function downloadJSON(name, data) {
  download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), name);
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
