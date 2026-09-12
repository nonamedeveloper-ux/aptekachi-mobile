export function validContact(value: string): boolean {
  const contact = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) return true;
  const digits = contact.replace(/\D/g, '');
  return /^\+?[\d\s()-]+$/.test(contact) && digits.length >= 9 && digits.length <= 15;
}

export function validTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function validProfileMetrics(age: string, weight: string, height: string): boolean {
  if (![age, weight, height].every(value => /^\d+(?:[.,]\d+)?$/.test(value.trim()))) return false;
  const values = [age, weight, height].map(value => Number(value.replace(',', '.')));
  return values.every(value => Number.isFinite(value) && value > 0)
    && Number.isInteger(values[0]) && values[0] <= 120;
}
