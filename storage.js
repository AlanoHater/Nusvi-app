export const STORAGE_KEY = "nusvi_registros_v1";

export function readLocalRecords() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalRecord(record) {
  const current = readLocalRecords();
  current.push(record);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
}
