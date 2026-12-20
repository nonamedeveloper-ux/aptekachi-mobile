// Server sog'liq ma'lumotlari API'sida 403 HEALTH_CONSENT_REQUIRED qaytarsa, ilova rozilik ekraniga o'tadi.
const listeners = new Set<() => void>();

export function onConsentRequired(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyConsentRequired() {
  for (const listener of [...listeners]) listener();
}
