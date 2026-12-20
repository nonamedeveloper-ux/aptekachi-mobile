// Server o'chiq (lokal) rejimda ro'yxatdan o'tish → saqlash → chiqish → qayta kirish oqimini
// haqiqiy src/api va src/data modullari ustida tekshiradi (AsyncStorage xotirada soxtalashtirilgan).
import { i18nStub } from './i18n-stub.mjs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

const root = new URL('../src/', import.meta.url);

function createRuntime() {
  const disk = {};
  const asyncStorage = {
    __esModule: true,
    default: {
      getItem: async key => (key in disk ? disk[key] : null),
      setItem: async (key, value) => { disk[key] = String(value); },
      removeItem: async key => { delete disk[key]; },
    },
  };
  const external = {
    '@react-native-async-storage/async-storage': asyncStorage,
    'expo-crypto': {
      CryptoDigestAlgorithm: { SHA256: 'sha256' },
      digestStringAsync: async (_algorithm, text) => crypto.createHash('sha256').update(text).digest('hex'),
      randomUUID: () => crypto.randomUUID(),
    },
    // Server o'chiq: client.ts o'rniga faqat kerakli eksportlar.
    './client': { API_ENABLED: false, apiClient: {}, apiErrorMessage: () => 'xato' },
    axios: { isAxiosError: error => !!error?.isAxiosError },
  };
  const cache = {};

  function load(file) {
    if (cache[file]) return cache[file];
    const source = fs.readFileSync(new URL(file, root), 'utf8');
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    });
    const module = { exports: {} };
    cache[file] = module.exports;
    const dir = path.posix.dirname(file);
    const require = name => { if (name === '@/i18n') return i18nStub;
      if (external[name]) return external[name];
      if (name.startsWith('./')) return load(path.posix.join(dir, name.slice(2)) + '.ts');
      if (name.startsWith('@/')) return load(name.slice(2) + '.ts');
      if (name.startsWith('@/state/')) return {};
      throw new Error('Kutilmagan modul: ' + name);
    };
    vm.runInNewContext(outputText, { module, exports: module.exports, require, console });
    cache[file] = module.exports;
    return module.exports;
  }

  return {
    disk,
    auth: load('api/auth.ts'),
    tokens: load('api/token-storage.ts'),
    storage: load('data/storage.ts'),
  };
}

const PHONE = '+998900000777';
const PASSWORD = 'Sinov-12345';
const state = (name, medicine) => ({
  profile: { name, contact: PHONE, age: '30', weight: '70', height: '175', gender: 'Erkak' },
  medicines: medicine ? [{ id: 'local-1', name: medicine }] : [],
  members: [],
  readNotices: [],
  reminders: true,
});

test('ro‘yxatdan o‘tish akkaunt va sessiyani qurilmaga saqlaydi, parol ochiq saqlanmaydi', async () => {
  const r = createRuntime();
  const user = await r.auth.register(PHONE, PASSWORD, 'Ali Valiyev');
  assert.equal(user.fullName, 'Ali Valiyev');

  const accounts = JSON.parse(r.disk['aptekachi.local-accounts.v1']);
  assert.ok(accounts[PHONE], 'akkaunt saqlanmadi');
  assert.ok(!r.disk['aptekachi.local-accounts.v1'].includes(PASSWORD), 'parol ochiq saqlangan');
  assert.equal((await r.tokens.getTokens()).account, PHONE, 'sessiya akkauntga bog‘lanmagan');
});

test('kirish faqat to‘g‘ri raqam va parol bilan', async () => {
  const r = createRuntime();
  await assert.rejects(r.auth.login(PHONE, PASSWORD), /ro‘yxatdan o‘tmagan/);
  await r.auth.register(PHONE, PASSWORD, 'Ali Valiyev');
  await assert.rejects(r.auth.register(PHONE, 'boshqa-12345', 'X'), /allaqachon/);
  await assert.rejects(r.auth.login(PHONE, 'notogri-123'), /Parol noto‘g‘ri/);
  assert.equal((await r.auth.login(PHONE, PASSWORD)).fullName, 'Ali Valiyev');
});

test('chiqib qayta kirganda profil va dorilar tiklanadi', async () => {
  const r = createRuntime();
  await r.auth.register(PHONE, PASSWORD, 'Ali Valiyev');
  await r.storage.saveState(PHONE, state('Ali Valiyev', 'Paratsetamol'));

  await r.auth.logout();
  assert.equal(await r.tokens.getTokens(), null, 'sessiya yopilmadi');
  assert.ok(r.disk[`aptekachi.state.v1:${PHONE}`], 'chiqishda ma’lumot o‘chib ketdi');

  await r.auth.login(PHONE, PASSWORD);
  const saved = await r.storage.loadState((await r.tokens.getTokens()).account);
  assert.equal(saved.profile.weight, '70');
  assert.equal(saved.medicines[0].name, 'Paratsetamol');
});

test('ikki akkaunt ma’lumoti bir-biriga aralashmaydi', async () => {
  const r = createRuntime();
  const OTHER = '+998900000888';
  await r.storage.saveState(PHONE, state('Ali', 'Paratsetamol'));
  await r.storage.saveState(OTHER, state('Vali', null));
  assert.equal((await r.storage.loadState(PHONE)).medicines.length, 1);
  assert.equal((await r.storage.loadState(OTHER)).medicines.length, 0);
});

test('eski umumiy holat akkauntga sizib o‘tmaydi (kontaminatsiya himoyasi)', async () => {
  const r = createRuntime();
  r.disk['aptekachi.state.v1'] = JSON.stringify(state('Eski', 'Ibuprofen'));
  // Haqiqiy akkaunt umumiy kalitdan o‘qimaydi — aks holda yangi akkaunt oldingi akkaunt
  // dorilarini (va ularning eslatmalarini) meros qilib olardi.
  assert.equal(await r.storage.loadState(PHONE), null, 'akkaunt umumiy holatni meros oldi');
  // saveState eski umumiy kalitni bir yo‘la tozalaydi.
  await r.storage.saveState(PHONE, state('Yangi', 'Paratsetamol'));
  assert.equal(r.disk['aptekachi.state.v1'], undefined, 'eski kalit tozalanmadi');
  assert.equal((await r.storage.loadState(PHONE)).medicines[0].name, 'Paratsetamol');
});
