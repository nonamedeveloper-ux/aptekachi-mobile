import { apiClient } from "./client";
export type ApiSchedule = {
  id: string;
  drugName: string;
  dosageNote: string | null;
  scheduleTimes: string[];
  startDate: string;
  endDate: string | null;
  isActive: boolean;
};
export async function createSchedule(input: {
  drugName: string;
  dosageNote: string;
  scheduleTimes: string[];
  startDate: string;
  endDate?: string;
}) {
  const response = await apiClient.post<{ data: ApiSchedule }>(
    "/schedules",
    input,
  );
  return response.data.data;
}
export async function listSchedules() {
  const response = await apiClient.get<{ data: ApiSchedule[] }>("/schedules");
  return response.data.data;
}

// Dori jadvalini tahrirlaydi. endDate: null — davolash muddatini olib tashlaydi (Muddatli → Doimiy).
export async function updateSchedule(
  id: string,
  input: {
    drugName?: string;
    dosageNote?: string;
    scheduleTimes?: string[];
    startDate?: string;
    endDate?: string | null;
  },
) {
  const response = await apiClient.patch<{ data: ApiSchedule }>(
    `/schedules/${id}`,
    input,
  );
  return response.data.data;
}

// Dorini o'chirish = jadvalni nofaol qilish (soft-delete). Server ro'yxatdan chiqaradi,
// doza tarixi saqlanib qoladi.
export async function deactivateSchedule(id: string) {
  await apiClient.patch(`/schedules/${id}/deactivate`);
}
export async function listDrugs(search?: string) {
  const response = await apiClient.get<{ data: { items: unknown[] } }>(
    "/drugs",
    { params: { search } },
  );
  return response.data.data.items;
}

// ---- Doza holati (kunlik) — server bilan sinxron ----
export type ApiDoseStatus = "PENDING" | "TAKEN" | "SKIPPED";

export type ApiDose = {
  scheduleId: string;
  status: ApiDoseStatus;
  scheduledAt: string;
  confirmedAt: string | null;
};

// Berilgan sanadagi jadvalning barcha vaqt-slotlarini bitta holatga keltiradi (idempotent upsert).
export async function setScheduleDoseStatus(
  scheduleId: string,
  date: string,
  status: ApiDoseStatus,
) {
  await apiClient.put(`/schedules/${scheduleId}/doses`, { date, status });
}

// Oraliqdagi (odatda bugungi) doza hodisalarini qaytaradi — ilova holatni shundan tiklaydi.
export async function listDoses(from: string, to: string) {
  const response = await apiClient.get<{ data: { items: ApiDose[] } }>(
    "/doses",
    { params: { from, to } },
  );
  return response.data.data.items;
}
