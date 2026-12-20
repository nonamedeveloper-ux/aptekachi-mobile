// Testlar uchun `@/i18n`: o'zbekcha matnning o'zi qaytadi.
export const i18nStub = {
  getLanguage: () => 'uz',
  setLanguage: () => {},
  t: (text, ...values) => text.replace(/\{(\d+)\}/g, (match, index) => String(values[Number(index) - 1] ?? match)),
};
