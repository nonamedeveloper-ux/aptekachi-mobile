# Yaqinlar: ota, ona va do'stni boshqarish funksiyasi sxemasi

Holat: loyiha (2026-12-06). Hozirgi `family` ekrani ([src/app/family.tsx](../src/app/family.tsx)) faqat namuna ma'lumot bilan ishlaydi va `features.family = false`. Bu hujjat uni haqiqiy funksiyaga aylantirish sxemasi.

## 1. Funksiya nima qiladi

Bitta foydalanuvchi (g'amxo'r) o'z yaqinlarining dori qabulini kuzatadi, kerak bo'lsa boshqaradi:

| Kim | Odatdagi holat | Ulanish turi | Standart ruxsat |
|---|---|---|---|
| Ota / Ona | Keksa, smartfoni bo'lmasligi yoki ilovadan foydalana olmasligi mumkin | **A** yoki **B** | Ko'rish + Boshqarish + Ogohlantirish |
| Do'st | O'z telefoni va hisobi bor | **A** | Ko'rish + Ogohlantirish |
| Turmush o'rtog'i, farzand, boshqa | Har xil | **A** yoki **B** | Tanlanadi |

Ikki xil ulanish:

- **A. Bog'langan hisob.** Yaqinning o'z Aptekachi hisobi bor. G'amxo'r taklif yuboradi, yaqin rozilik beradi. Ma'lumot yaqinniki, g'amxo'r faqat ruxsat berilganini ko'radi.
- **B. Boshqariladigan profil.** Yaqinning hisobi yo'q (masalan, keksa ona). G'amxo'r uning nomidan profil ochadi, jadvalni o'zi kiritadi va dozalarni belgilaydi. Keyinchalik yaqin o'z hisobini ochsa, profilni "o'ziga oladi" (B → A).

## 2. Ruxsatlar

| Ruxsat | Nima beradi |
|---|---|
| `VIEW` | Bugungi dozalar, qabul tarixi, intizom foizi, PDF hisobot |
| `MANAGE` | Dori qo'shish/tahrirlash, dozani "Qabul qildi / O'tkazdi" deb belgilash |
| `ALERTS` | Doza belgilanmasa g'amxo'rga bildirishnoma |

Qoidalar:

- Bemor (hisob egasi) ruxsatni istalgan vaqtda o'zgartiradi yoki ulanishni bekor qiladi.
- `MANAGE` faqat bemor rozi bo'lsa beriladi. B turdagi profilda `MANAGE` doim yoqiq.
- Bitta bemorning bir nechta g'amxo'ri bo'lishi mumkin (masalan, ona uchun ikki farzand).
- G'amxo'r bemorning boshqa g'amxo'rlarini ko'rmaydi, faqat bemor ko'radi.

## 3. Ma'lumotlar modeli

```mermaid
erDiagram
    USER ||--o{ CARE_LINK : "g'amxo'r sifatida"
    SUBJECT ||--o{ CARE_LINK : "kuzatiladi"
    USER ||--o| SUBJECT : "o'zi (A turi)"
    MANAGED_PROFILE ||--|| SUBJECT : "B turi"
    SUBJECT ||--o{ SCHEDULE : "dori jadvali"
    SCHEDULE ||--o{ DOSE : "kunlik dozalar"
    CARE_LINK ||--o{ CARE_INVITE : "taklif"

    SUBJECT {
      uuid id
      enum kind "USER | MANAGED"
      uuid userId "A turida"
      uuid managedProfileId "B turida"
    }
    MANAGED_PROFILE {
      uuid id
      uuid createdByUserId
      string fullName
      int birthYear "ixtiyoriy"
      string phone "ixtiyoriy, B->A uchun"
    }
    CARE_LINK {
      uuid id
      uuid subjectId
      uuid caregiverUserId
      enum relation "OTA | ONA | DOST | TURMUSH_ORTOGI | FARZAND | BOSHQA"
      string relationLabel "BOSHQA bo'lsa"
      enum[] permissions "VIEW | MANAGE | ALERTS"
      enum status "PENDING | ACTIVE | REVOKED"
      datetime createdAt
      datetime revokedAt
    }
    CARE_INVITE {
      uuid id
      uuid careLinkId
      string code "6 xonali, 48 soat"
      string phone "kimga yuborildi"
      datetime expiresAt
      datetime acceptedAt
    }
    SCHEDULE {
      uuid id
      uuid subjectId "hozirgi userId o'rniga"
    }
    DOSE {
      uuid id
      uuid scheduleId
      enum status "PENDING | TAKEN | SKIPPED"
      uuid recordedByUserId "kim belgiladi"
    }
```

Asosiy g'oya: **`Subject`**, ya'ni "kimning dorisi". Hozir jadval `userId` ga bog'langan. Uni `subjectId` ga o'tkazilsa, bemorning o'zi va boshqariladigan profil bir xil ishlaydi. Hisobot API'sidagi `familyMemberId` / `subjectId` parametri ([report.api.ts](../src/features/reports/api/report.api.ts)) shunga mos.

`DOSE.recordedByUserId` kerak, chunki jurnalda "Qabul qilindi — ona o'zi belgiladi" yoki "… — Akmal belgiladi" ko'rinishi muhim.

## 4. API (backend)

Barchasi `Bearer` token bilan. G'amxo'r endpointlarida server har so'rovda `CareLink.status = ACTIVE` va kerakli ruxsatni tekshiradi.

| Metod va yo'l | Kim | Vazifa |
|---|---|---|
| `GET /care/subjects` | har kim | Men kuzatayotgan yaqinlar ro'yxati (+ bugungi qisqa holat) |
| `POST /care/managed-profiles` | g'amxo'r | B turdagi profil ochish → `subject` + `ACTIVE` link |
| `POST /care/invites` | g'amxo'r | A turi: `{ phone, relation, permissions }` → kod/havola |
| `GET /care/invites/:code` | yaqin | Taklif tafsiloti (kim, qanday ruxsat) |
| `POST /care/invites/:code/accept` | yaqin | Rozilik → link `ACTIVE` |
| `POST /care/invites/:code/decline` | yaqin | Rad etish |
| `GET /care/caregivers` | bemor | Meni kim kuzatyapti |
| `PATCH /care/links/:id` | bemor | Ruxsatlarni o'zgartirish |
| `DELETE /care/links/:id` | bemor yoki g'amxo'r | Ulanishni bekor qilish (`REVOKED`) |
| `POST /care/managed-profiles/:id/claim` | yaqin | B → A: profilni o'z hisobiga olish (telefon OTP bilan) |
| `GET /schedules?subjectId=` | `VIEW` | Yaqinning jadvali |
| `POST/PATCH /schedules` (`subjectId` bilan) | `MANAGE` | Yaqinning dorisini qo'shish/tahrirlash |
| `PUT /schedules/:id/doses` | `MANAGE` | Yaqinning dozasini belgilash |
| `GET /reports/medication?subjectId=` | `VIEW` | Yaqin uchun PDF hisobot ma'lumoti |

Mavjud `/schedules` endpointlari `subjectId` berilmasa hozirgidek ishlaydi (bemorning o'zi). Shu sababli eski ilova buzilmaydi.

## 5. Asosiy oqimlar

### 5.1. Do'st yoki ota-onani taklif qilish (A turi)

```mermaid
sequenceDiagram
    actor G as G'amxo'r
    participant App as Aptekachi (G)
    participant API as Backend
    actor Y as Yaqin (ota / do'st)
    participant AppY as Aptekachi (Y)

    G->>App: Yaqinlarim → Qo'shish → "Ona" → "Hisobi bor"
    App->>API: POST /care/invites {phone, relation, permissions}
    API-->>App: code + havola
    App->>G: Ulashish oynasi (Telegram, SMS…)
    G-->>Y: Havola / kod
    Y->>AppY: Havolani ochadi (yoki kodni kiritadi)
    AppY->>API: GET /care/invites/:code
    API-->>AppY: "Akmal sizning dori qabulingizni ko'rmoqchi: Ko'rish, Ogohlantirish"
    Y->>AppY: Ruxsatlarni ko'rib, "Roziman"
    AppY->>API: POST /care/invites/:code/accept
    API-->>App: push "Onangiz taklifni qabul qildi"
```

Taklif 48 soatda eskiradi. Bir telefon raqamiga 24 soatda 5 tadan ko'p taklif yuborilmaydi (spamga qarshi).

### 5.2. Smartfoni yo'q ota yoki ona (B turi)

1. Yaqinlarim → Qo'shish → "Ota" → "Hisobi yo'q, o'zim boshqaraman".
2. Ism, tug'ilgan yil (ixtiyoriy) → `POST /care/managed-profiles`.
3. Dori qo'shish ekrani ochiladi. Bu mavjud [add-medicine.tsx](../src/app/add-medicine.tsx), faqat `subjectId` bilan.
4. Eslatmalar **g'amxo'rning telefoniga** keladi: "Otangizga 08:00 dagi Biotin vaqti".
5. G'amxo'r dozani belgilaydi (masalan, otasiga qo'ng'iroq qilib so'raydi).

### 5.3. Doza belgilanmadi — ogohlantirish

```mermaid
flowchart LR
    A[Doza vaqti 08:00] --> B{08:30 gacha belgilandimi?}
    B -- Ha --> C[Hech narsa]
    B -- Yo'q --> D[Bemorga qayta eslatma]
    D --> E{09:00 gacha belgilandimi?}
    E -- Ha --> C
    E -- Yo'q --> F[ALERTS ruxsatli g'amxo'rlarga push:<br/>Onangiz 08:00 dagi dozani belgilamadi]
    F --> G[G'amxo'r: Qo'ng'iroq qilish / Ochish]
```

Kutish vaqti (30 + 30 daqiqa) bemor sozlamasida o'zgartiriladi. Server tomonda cron/queue ishlaydi. Remote push uchun dev build kerak, Expo Go'da ishlamaydi.

### 5.4. Bekor qilish

- Bemor: Profil → "Meni kim kuzatyapti" → g'amxo'r → "Kirishni to'xtatish". Link darhol `REVOKED` bo'ladi, g'amxo'rga xabar boradi.
- G'amxo'r: Yaqin kartasi → "Kuzatishni to'xtatish".
- B turi profilni o'chirish: faqat yaratgan g'amxo'r, tasdiq bilan; jadval va tarix 30 kun saqlanadi.

## 6. Ilova ekranlari

| Ekran | Marshrut | Tarkibi |
|---|---|---|
| Yaqinlarim | `/care` (hozirgi `/family` o'rniga) | Yaqinlar kartalari: ism, kimligi, bugun `2/3`, oxirgi qayd, ⚠️ belgilanmagan doza. "Yaqin qo'shish" tugmasi |
| Yaqin qo'shish | `/care/add` | 1) Kim: Ota · Ona · Do'st · Turmush o'rtog'i · Farzand · Boshqa → 2) Hisobi bormi? → 3) Ruxsatlar (standartlar §1 jadvalidan) |
| Yaqin kartasi | `/care/[subjectId]` | Bugungi dozalar (MANAGE bo'lsa belgilash tugmalari), 7 kunlik intizom, "Qo'ng'iroq qilish", "Hisobot (PDF)", "Dorilar", "Sozlamalar" |
| Taklifni qabul qilish | `/care/invite/[code]` (deep link) | Kim taklif qilgan, qaysi ruxsatlar, "Roziman" / "Rad etish" |
| Meni kim kuzatyapti | `/care/caregivers` | G'amxo'rlar, ruxsatlarni o'zgartirish, to'xtatish |

Bosh sahifaga qo'shiladigan narsa: tepada **"Kimning jadvali"** tanlagichi (`Men · Onam · Otam`). U faqat kamida bitta `MANAGE` ruxsatli yaqin bo'lsa ko'rinadi. Tanlansa bosh sahifa, kalendar va tarix o'sha yaqin ma'lumotini ko'rsatadi, sarlavhada "Onam uchun" yozuvi turadi.

Keksa foydalanuvchi uchun: yaqin kartasida katta "Qo'ng'iroq qilish" tugmasi (`tel:`), bosish maydonlari ≥ 48 dp, holat matn bilan ham yoziladi (faqat rang emas).

## 7. Ilova kodi tuzilmasi

```
src/features/care/
  types/care.types.ts           Subject, CareLink, Permission, Relation
  api/care.api.ts               §4 endpointlari
  hooks/useCareSubjects.ts      ro'yxat + bugungi holat
  hooks/useActiveSubject.ts     "Kimning jadvali" tanlovi
  components/SubjectSwitcher.tsx
  components/CareMemberCard.tsx
  components/PermissionPicker.tsx
src/app/care/index.tsx, add.tsx, [subjectId].tsx, invite/[code].tsx, caregivers.tsx
```

`app-state` o'zgarishlari:

- `activeSubjectId` qo'shiladi (standart: o'zi).
- Jadval va doza chaqiruvlariga `subjectId` uzatiladi.
- Mavjud `members` / `setMembers` lokal massivi API'dan keladigan `subjects` bilan almashtiriladi.

Namuna rejimi uchun hozirgi `demoMembers` (ona, o'g'il) saqlanadi.

`features.family` flagi `features.care` deb qayta nomlanadi va 1-bosqich tayyor bo'lganda yoqiladi.

## 8. Maxfiylik va xavfsizlik

- Rozilik ekranida aynan nima ko'rinishi yoziladi. Rozilik vaqti va matni serverda saqlanadi.
- Server har bir so'rovda ruxsatni tekshiradi; ilova tomonidagi yashirish yetarli emas.
- Audit jurnali: kim qaysi yaqin ma'lumotini ko'rdi yoki o'zgartirdi (`careLinkId`, `action`, vaqt).
- Push matnida dori nomi yozilmaydi, faqat "dozani belgilamadi" deyiladi. Bildirishnoma qulflangan ekranda ham ko'rinadi.
- PDF hisobot fayl nomida yaqin ismi bo'lmaydi (hozirgi qoida saqlanadi).

## 9. Bosqichlar

| Bosqich | Ichida | Natija |
|---|---|---|
| **1. Kuzatish (MVP)** | `Subject`, `CareLink`, taklif/qabul, `VIEW`, Yaqinlarim + Yaqin kartasi, hisobot `subjectId` bilan | Do'st yoki ota-onaning intizomini ko'rish |
| **2. Ogohlantirish** | `ALERTS`, server cron, push (dev build) | "Onangiz dozani belgilamadi" |
| **3. Boshqarish** | `MANAGE`, B turdagi profil, "Kimning jadvali" tanlagichi, `recordedByUserId` | Smartfoni yo'q ota-ona uchun jadval yuritish |
| **4. O'ziga olish** | B → A `claim`, OTP | Ota-ona keyin o'z hisobiga o'tadi |

## 10. Ochiq savollar

1. Backend repoda (`aptekachi-back`) avvaldan `family` moduli bor deyilgan (docs/INTEGRATION_TEST_REPORT_2026-09-23.md). Uning tuzilmasi bu sxemaga qanchalik mos kelishini tekshirish kerak. Bu mashinadan repo o'qilmadi.
2. Taklif SMS orqali yuborilsinmi (pullik provayder kerak) yoki faqat havola ulashilsinmi? Sxemada havola qabul qilingan.
3. Ogohlantirish kutish vaqtlari (30 + 30 daqiqa) to'g'rimi?
4. Bitta yaqinga eng ko'pi bilan nechta g'amxo'r ruxsat etiladi (taklif: 5)?
