import { t } from '@/i18n';
export type OcrResult = {
  name?: string;
  dose?: string;
  timesPerDay?: number;
  durationDays?: number;
};

// OCR xizmati hali ulanmagan holatda tashlanadi — surat mazmunidan mustaqil
// ravishda davolash ma'lumoti "topilgandek" ko'rsatilmasligi kerak.
export class OcrUnavailableError extends Error {
  constructor() {
    super(t('OCR xizmati hali ulanmagan.'));
    this.name = 'OcrUnavailableError';
  }
}

// Haqiqiy API manzili shu yerga qo'yiladi (masalan 'https://api.example.uz/ocr/prescription').
const OCR_ENDPOINT = '';

// API javobi (shakli hozircha noma'lum) shu yerda OcrResult'ga moslashtiriladi.
function mapApiResponse(json: any): OcrResult {
  return {
    name: json?.name ?? json?.drugName,
    dose: json?.dose,
    timesPerDay: json?.timesPerDay,
    durationDays: json?.durationDays,
  };
}

export async function recognizePrescription(imageUri: string): Promise<OcrResult> {
  if (!OCR_ENDPOINT) {
    throw new OcrUnavailableError();
  }

  const form = new FormData();
  form.append('image', {
    uri: imageUri,
    name: 'prescription.jpg',
    type: 'image/jpeg',
  } as unknown as Blob);

  const response = await fetch(OCR_ENDPOINT, {
    method: 'POST',
    body: form,
  });

  if (!response.ok) {
    throw new Error(t('OCR so‘rovi muvaffaqiyatsiz bo‘ldi'));
  }

  const json = await response.json();
  return mapApiResponse(json);
}
