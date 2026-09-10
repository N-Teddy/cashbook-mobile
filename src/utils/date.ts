export function toIsoDate(date: Date | string | number): string {
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

export function formatDateString(date: Date | string | number): string {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}

export function getStartOfMonth(date = new Date()): string {
  const start = new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
  return start.toISOString();
}

export function getEndOfMonth(date = new Date()): string {
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
  return end.toISOString();
}
