import { i18nStub } from './i18n-stub.mjs';
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

function load(file, require) {
  const source = fs.readFileSync(
    new URL("../src/data/" + file, import.meta.url),
    "utf8",
  );
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, require: name => name === '@/i18n' ? i18nStub : require(name), console });
  return exports;
}

function setup(
  platform = "android",
  permission = "granted",
  hasChannelProvider = true,
) {
  const calls = [];
  const requests = [];
  let responseListener;
  const local = {
    setNotificationHandler: () => calls.push("handler"),
    cancelAllScheduledNotificationsAsync: async () => {
      calls.push("cancel");
      requests.length = 0;
    },
    setNotificationChannelAsync: async (id, channel) => {
      calls.push("channel");
      local.channel = { id, ...channel };
    },
    deleteNotificationChannelAsync: async (id) => {
      (local.deleted ??= []).push(id);
    },
    requestPermissionsAsync: async () => {
      calls.push("permission");
      return { status: permission };
    },
    scheduleNotificationAsync: async (request) => {
      requests.push(request);
    },
    setNotificationCategoryAsync: async (id, actions) => {
      local.category = { id, actions };
    },
    addNotificationResponseReceivedListener: (listener) => {
      responseListener = listener;
      return {
        remove: () => {
          responseListener = undefined;
        },
      };
    },
    getLastNotificationResponseAsync: async () => null,
    dismissNotificationAsync: async (id) => {
      calls.push(`dismiss:${id}`);
    },
    dismissAllNotificationsAsync: async () => {
      calls.push("dismiss-all");
    },
    clearLastNotificationResponseAsync: async () => {
      calls.push("clear-response");
    },
    AndroidImportance: { MAX: 5 },
    SchedulableTriggerInputTypes: { DAILY: "daily", WEEKLY: "weekly" },
  };
  // Exercise the adapter too. Any root-barrel import (which starts remote push)
  // fails immediately instead of being hidden by a permissive module mock.
  const adapter = load("local-notifications.ts", (name) => {
    assert.ok(
      name.startsWith("expo-notifications/build/"),
      "Remote push barrel imported",
    );
    return local;
  });
  const api = load("notifications.ts", (name) => {
    if (name === "./local-notifications") return adapter;
    if (name === "react-native")
      return { Platform: { OS: platform, Version: 36 } };
    if (name === "expo")
      return {
        requireOptionalNativeModule: (moduleName) => {
          assert.equal(moduleName, "NotificationsChannelsProvider");
          return hasChannelProvider ? {} : null;
        },
      };
    throw new Error("Unexpected dependency: " + name);
  });
  return {
    ...api,
    calls,
    requests,
    local,
    emitResponse: (response) => responseListener?.(response),
  };
}

const medicine = {
  id: "test",
  name: "Test",
  dose: "1 tabletka",
  schedule: {
    times: ["09:30"],
    days: [],
    startDate: "2020-01-01",
    durationDays: null,
    reminder: true,
  },
};

test("test notification sends immediately without cancelling medicine reminders", async () => {
  const r = setup();
  assert.equal(await r.sendTestNotification(), "sent");
  assert.deepEqual(r.calls, ["handler", "channel", "permission"]);
  assert.equal(r.requests[0].content.data.test, true);
  assert.equal(r.requests[0].trigger.channelId, "medicine-reminders-mirjalol");
});

test("test notification reports unavailable native support for an in-app preview", async () => {
  const r = setup("android", "granted", false);
  assert.equal(await r.sendTestNotification(), "unsupported");
  assert.deepEqual(r.calls, []);
});

test("test notification reports denied permission without scheduling", async () => {
  const r = setup("android", "denied");
  assert.equal(await r.sendTestNotification(), "denied");
  assert.equal(r.requests.length, 0);
});

test("chiqishda barcha eslatmalar bekor qilinadi va panel tozalanadi", async () => {
  const r = setup();
  await r.syncMedicineReminders([medicine], true);
  assert.equal(r.requests.length, 1, "avval bitta eslatma rejalashtirilgan");
  await r.cancelAllMedicineReminders();
  assert.equal(r.requests.length, 0, "rejalashtirilgan eslatmalar bekor qilinmadi");
  assert.ok(r.calls.includes("dismiss-all"), "paneldagi bildirishnomalar tozalanmadi");
});

test("qo'llab-quvvatlanmaganда chiqish tozalashi native chaqiruvsiz o'tadi", async () => {
  const r = setup("android", "granted", false);
  await r.cancelAllMedicineReminders();
  assert.deepEqual(r.calls, []);
});

test("Android local reminders create their channel before permission and use it", async () => {
  const r = setup();
  await r.syncMedicineReminders([medicine], true);
  assert.deepEqual(r.calls, ["handler", "cancel", "channel", "permission"]);
  assert.equal(r.requests[0].trigger.channelId, "medicine-reminders-mirjalol");
  assert.equal(r.requests[0].trigger.hour, 9);
  assert.equal(r.requests[0].trigger.minute, 30);
});

test("iOS weekly reminders preserve weekday mapping", async () => {
  const r = setup("ios");
  await r.syncMedicineReminders(
    [{ ...medicine, schedule: { ...medicine.schedule, days: [0, 6] } }],
    true,
  );
  assert.deepEqual(
    r.requests.map((x) => x.trigger.weekday),
    [1, 7],
  );
  assert.ok(!r.calls.includes("channel"));
});

test("web skips native notification calls", async () => {
  const r = setup("web");
  await r.syncMedicineReminders([medicine], true);
  assert.deepEqual(r.calls, []);
});

test("missing Android channel provider skips all native calls across repeated syncs", async () => {
  const r = setup("android", "granted", false);
  assert.equal(r.supportsMedicineReminders, false);
  r.local.setNotificationChannelAsync = async () => {
    throw new Error("null cannot be cast to NotificationsChannelsProvider");
  };
  await r.syncMedicineReminders([medicine], true);
  await r.syncMedicineReminders([medicine], true);
  await r.syncMedicineReminders([], false);
  assert.deepEqual(r.calls, []);
  assert.equal(r.requests.length, 0);
});

test("denied permission does not schedule reminders", async () => {
  const r = setup("android", "denied");
  await r.syncMedicineReminders([medicine], true);
  assert.equal(r.requests.length, 0);
});

test("repeating reminder actions apply once per occurrence and dismiss the notification", async () => {
  const r = setup();
  const actions = [];
  r.listenMedicineActions((medicineId, action) =>
    actions.push([medicineId, action]),
  );

  for (const [date, actionIdentifier] of [
    [1000, "taken"],
    [1000, "taken"],
    [2000, "taken"],
    [3000, "skip"],
  ]) {
    r.emitResponse({
      actionIdentifier,
      notification: {
        date,
        request: {
          identifier: "daily-reminder",
          content: { data: { medicineId: "medicine-1" } },
        },
      },
    });
  }

  assert.deepEqual(actions, [
    ["medicine-1", "taken"],
    ["medicine-1", "taken"],
    ["medicine-1", "missed"],
  ]);
  assert.deepEqual(
    r.calls.filter((call) => call.startsWith("dismiss:")),
    [
      "dismiss:daily-reminder",
      "dismiss:daily-reminder",
      "dismiss:daily-reminder",
    ],
  );
  assert.equal(r.calls.filter((call) => call === "clear-response").length, 3);
});

test("disabling during an active sync leaves no reminders behind", async () => {
  const r = setup();
  await Promise.all([
    r.syncMedicineReminders([medicine], true),
    r.syncMedicineReminders([medicine], false),
  ]);
  assert.equal(r.requests.length, 0);
  assert.equal(r.calls.at(-1), "cancel");
});

test("a native failure is reported and does not poison subsequent updates", async () => {
  const r = setup();
  r.local.requestPermissionsAsync = async () => {
    throw new Error("native failure");
  };
  await assert.rejects(
    r.syncMedicineReminders([medicine], true),
    /native failure/,
  );
  await r.syncMedicineReminders([], false);
  assert.equal(r.calls.at(-1), "cancel");
});

test("namuna eslatmalari takrorlanmaydi: 24 soat ichida bir martalik va belgilangan", async () => {
  const r = setup();
  r.local.SchedulableTriggerInputTypes.DATE = "date";
  await r.syncMedicineReminders([medicine], true, null, true);
  assert.equal(r.requests.length, 1);
  const { content, trigger } = r.requests[0];
  assert.equal(trigger.type, "date");
  const delta = new Date(trigger.date).getTime() - Date.now();
  assert.ok(delta > 0 && delta <= 25 * 3600_000, "24 soatdan tashqarida");
  assert.equal(content.title, "[Namuna] Test");
  assert.equal(content.data.demo, true);
});

test("kechiktirilgan sinov eslatmasi tugmali, bosilganda dori holatiga tegmaydi", async () => {
  const r = setup();
  r.local.SchedulableTriggerInputTypes.TIME_INTERVAL = "timeInterval";
  assert.equal(await r.scheduleTestReminder(), "scheduled");
  assert.equal(r.requests[0].trigger.seconds, 10);
  assert.equal(r.requests[0].content.categoryIdentifier, "medicine_reminder");
  const actions = [];
  r.listenMedicineActions((...args) => actions.push(args));
  r.emitResponse({
    actionIdentifier: "taken",
    notification: { date: 1, request: { identifier: "t", content: r.requests[0].content } },
  });
  assert.equal(actions.length, 0);
  assert.ok(r.calls.includes("dismiss:t"));
});

test("telefondagi holat sinov xabarlarisiz, ruxsat so'ramasdan o'qiladi", async () => {
  const r = setup();
  r.local.getPermissionsAsync = async () => ({ status: "granted" });
  r.local.getAllScheduledNotificationsAsync = async () => r.requests;
  await r.syncMedicineReminders([medicine], true, "acc");
  await r.sendTestNotification();
  const before = r.calls.length;
  const status = await r.getReminderStatus();
  assert.equal(status.permission, "granted");
  assert.equal(JSON.stringify(status.scheduled), '[{"medicineId":"test","count":1}]');
  assert.equal(r.calls.length, before);
});

test("har bir ovoz: kanal va xabar bir xil faylni ishlatadi, fayl app.json da ulangan", async () => {
  const app = JSON.parse(fs.readFileSync(new URL("../app.json", import.meta.url), "utf8"));
  const [, options] = app.expo.plugins.find((p) => p[0] === "expo-notifications");
  for (const { id, file } of setup().REMINDER_SOUNDS) {
    const r = setup();
    await r.syncMedicineReminders([medicine], true, null, false, { enabled: true, id });
    const { content, trigger } = r.requests[0];
    assert.equal(trigger.channelId, "medicine-reminders-" + id);
    assert.equal(r.local.channel.id, trigger.channelId);
    assert.equal(r.local.channel.enableVibrate, true);
    if (file === null) {
      // Telefon ovozi: kanalga `sound` berilmaydi (null bo'lsa ovozsiz bo'lib qolardi).
      assert.ok(!("sound" in r.local.channel));
      assert.equal(content.sound, "default");
      continue;
    }
    assert.equal(r.local.channel.sound, file);
    assert.equal(content.sound, file);
    const path = options.sounds.find((p) => p.endsWith("/" + file));
    assert.ok(path && fs.existsSync(new URL("../" + path, import.meta.url)), file);
  }
});

test("ovoz o'chiq: eslatma ovozsiz, lekin tebranish bilan rejalashtiriladi", async () => {
  const r = setup();
  await r.syncMedicineReminders([medicine], true, null, false, { enabled: false, id: "dilzoda" });
  assert.equal(r.requests.length, 1);
  assert.equal(r.requests[0].content.sound, false);
  assert.equal(r.requests[0].trigger.channelId, "medicine-reminders-silent");
  assert.equal(r.local.channel.sound, null);
  assert.equal(r.local.channel.enableVibrate, true);
});

test("ovoz almashganda eslatmalar yangi kanalga o'tadi, eski kanallar o'chadi", async () => {
  const r = setup();
  await r.syncMedicineReminders([medicine], true);
  assert.ok(r.local.deleted.includes("medicine-reminders"));
  assert.ok(r.local.deleted.includes("medicine-reminders-voice"));
  r.local.deleted = [];
  await r.syncMedicineReminders([medicine], true, null, false, { enabled: true, id: "farruh" });
  assert.equal(r.requests.length, 1);
  assert.equal(r.requests[0].trigger.channelId, "medicine-reminders-farruh");
  assert.ok(r.local.deleted.includes("medicine-reminders-mirjalol"));
  assert.ok(!r.local.deleted.includes("medicine-reminders-farruh"), "ishlatilayotgan kanal o'chirildi");
});

test("ovoz tanlovi saqlanadi, buzuq yoki noma'lum qiymat standartga qaytadi", async () => {
  const store = new Map();
  const api = setup();
  const sound = load("reminder-sound.ts", (name) =>
    name === "@/data/notifications"
      ? api
      : { __esModule: true, default: { getItem: async (k) => store.get(k) ?? null, setItem: async (k, v) => void store.set(k, v) } },
  );
  const read = async () => ({ ...(await sound.loadReminderSound()) });
  assert.deepEqual(await read(), { enabled: true, id: "mirjalol" });
  await sound.saveReminderSound({ enabled: false, id: "dilzoda" });
  assert.deepEqual(await read(), { enabled: false, id: "dilzoda" });
  const [key] = store.keys();
  store.set(key, '{"enabled":false,"id":"yoq"}');
  assert.deepEqual(await read(), { enabled: false, id: "mirjalol" });
  store.set(key, "{buzuq");
  assert.deepEqual(await read(), { enabled: true, id: "mirjalol" });
});

test("ruxsat hali so'ralmagan bo'lsa, rad etilgan deb ko'rsatilmaydi", async () => {
  const r = setup();
  r.local.getAllScheduledNotificationsAsync = async () => [];
  r.local.getPermissionsAsync = async () => ({ status: "denied", canAskAgain: true });
  assert.equal((await r.getReminderStatus()).permission, "undetermined");
  r.local.getPermissionsAsync = async () => ({ status: "denied", canAskAgain: false });
  assert.equal((await r.getReminderStatus()).permission, "denied");
});
