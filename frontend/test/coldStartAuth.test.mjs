import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AUTH_TOKEN_STORAGE_KEY,
  CACHED_USER_STORAGE_KEY,
  DEMO_TOKEN_STORAGE_KEY,
  clearAuthStorage,
  readAuthToken,
  readCachedUser,
  writeCachedUser,
  writeDemoToken,
} from '../src/utils/authStorage.ts';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => { store.set(key, String(value)); },
    removeItem: (key) => { store.delete(key); },
    clear: () => { store.clear(); },
  };
}

const sampleUser = {
  id: 'user-1',
  name: 'Test User',
  email: 'test@example.com',
  isDemo: false,
  plan: 'free',
  draftsUsed: 2,
  draftLimit: 20,
  usagePeriodStart: '2026-12-01T00:00:00.000Z',
  quotaCycleStartAt: '2026-12-01T00:00:00.000Z',
  usagePeriodResetAt: '2026-12-31T00:00:00.000Z',
  googleConnected: true,
  spreadsheetId: null,
  sheetName: 'Sheet1',
  createdAt: '2026-12-01T00:00:00.000Z',
};

test('cached user is read synchronously and cleared cleanly on logout', () => {
  const localStorage = createMemoryStorage();
  const sessionStorage = createMemoryStorage();
  globalThis.window = { localStorage, sessionStorage };

  assert.equal(readCachedUser(), null);
  writeCachedUser(sampleUser);
  assert.deepEqual(readCachedUser(), sampleUser);

  localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-token');
  assert.equal(readAuthToken(), 'jwt-token');

  clearAuthStorage();
  assert.equal(readCachedUser(), null);
  assert.equal(readAuthToken(), null);
  assert.equal(localStorage.getItem(CACHED_USER_STORAGE_KEY), null);
  assert.equal(localStorage.getItem(AUTH_TOKEN_STORAGE_KEY), null);
});

test('demo cached user requires a demo token and clears both on logout', () => {
  const localStorage = createMemoryStorage();
  const sessionStorage = createMemoryStorage();
  globalThis.window = { localStorage, sessionStorage };

  const demoUser = { ...sampleUser, isDemo: true };
  writeCachedUser(demoUser);
  assert.equal(readCachedUser(), null);

  writeDemoToken('demo-jwt');
  writeCachedUser(demoUser);
  assert.deepEqual(readCachedUser(), demoUser);
  assert.equal(readAuthToken(), 'demo-jwt');

  clearAuthStorage();
  assert.equal(readCachedUser(), null);
  assert.equal(readAuthToken(), null);
  assert.equal(localStorage.getItem(DEMO_TOKEN_STORAGE_KEY), null);
});

test('corrupted cached user JSON is safely discarded', () => {
  const localStorage = createMemoryStorage();
  const sessionStorage = createMemoryStorage();
  globalThis.window = { localStorage, sessionStorage };

  localStorage.setItem(CACHED_USER_STORAGE_KEY, '{bad-json');
  assert.equal(readCachedUser(), null);
  assert.equal(localStorage.getItem(CACHED_USER_STORAGE_KEY), null);
});
