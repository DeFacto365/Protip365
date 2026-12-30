const mockStore = new Map<string, string>();
jest.mock('expo-secure-store', () => ({getItem: (key: string) => mockStore.get(key) ?? null, setItem: (key: string, value: string) => mockStore.set(key, value), deleteItemAsync: async (key: string) => {mockStore.delete(key);}}));
jest.mock('expo-crypto', () => ({CryptoDigestAlgorithm: {SHA256: 'sha256'}, getRandomBytes: (n: number) => require('crypto').randomBytes(n), digestStringAsync: async (_: string, value: string) => require('crypto').createHash('sha256').update(value).digest('hex')}));
jest.mock('expo-local-authentication', () => ({hasHardwareAsync: async () => true, isEnrolledAsync: async () => true, supportedAuthenticationTypesAsync: async () => [2], authenticateAsync: jest.fn(async () => ({success: true}))}));
import * as LocalAuthentication from 'expo-local-authentication';
import {biometricName, removePasscode, authenticateBiometric, clearAppLock, enablePasscode, getLockConfig, isBiometricAuthenticationActive, requireDatabaseUnlocked, setBiometricEnabled, setDatabaseUnlocked, verifyPasscode, verifyRecoveryKey} from './appLock';
beforeEach(() => {mockStore.clear(); setDatabaseUnlocked(false); jest.clearAllMocks();});
it('requires six digits and gates storage until unlocked', async () => {
  await expect(enablePasscode('123')).rejects.toThrow('invalid_passcode');
  await enablePasscode('582941'); expect(getLockConfig().enabled).toBe(true);
  expect(() => requireDatabaseUnlocked()).toThrow('locked');
  expect((await verifyPasscode('582941')).ok).toBe(true);
  setDatabaseUnlocked(true); expect(() => requireDatabaseUnlocked()).not.toThrow();
  setDatabaseUnlocked(false); expect(() => requireDatabaseUnlocked()).toThrow();
});
it('rotates the PIN and recovery key together', async () => {
  const oldKey = await enablePasscode('582941');
  expect((await verifyRecoveryKey(oldKey.toLowerCase())).ok).toBe(true);
  const newKey = await enablePasscode('294815');
  expect((await verifyPasscode('582941')).ok).toBe(false);
  expect((await verifyRecoveryKey(oldKey)).ok).toBe(false);
  expect((await verifyPasscode('294815')).ok).toBe(true);
  expect((await verifyRecoveryKey(newKey)).ok).toBe(true);
  expect([...mockStore.values()].join(' ')).not.toContain('294815');
});
it('persists throttling across PIN and recovery attempts', async () => {
  const key = await enablePasscode('582941');
  for(let i=0;i<5;i++) await verifyPasscode('000000');
  expect((await verifyRecoveryKey(key)).remainingSeconds).toBeGreaterThan(0);
});
it('marks biometric prompts active, requires strong biometrics and disables system PIN fallback', async () => {
  jest.mocked(LocalAuthentication.authenticateAsync).mockImplementationOnce(async options => {
    expect(isBiometricAuthenticationActive()).toBe(true);
    expect(options).toMatchObject({disableDeviceFallback: true, biometricsSecurityLevel: 'strong'});
    return {success: false, error: 'user_cancel'};
  });
  expect(await setBiometricEnabled(true, 'Unlock')).toBe(false);
  expect(getLockConfig().biometricEnabled).toBe(false);
  expect(isBiometricAuthenticationActive()).toBe(false);
  expect(await authenticateBiometric('Unlock')).toBe(true);
});
it('removes lock credentials and biometric access', async () => {
  await enablePasscode('582941'); await setBiometricEnabled(true, 'Unlock');
  await clearAppLock(); expect(getLockConfig()).toEqual({enabled: false, passcodeEnabled: false, biometricEnabled: false});
  expect((await verifyPasscode('582941')).ok).toBe(false);
});
it('unlocks credentials saved by the previous app version', async () => {
  const salt = 'legacy-salt';
  const digest = (value: string) => require('crypto').createHash('sha256').update(`${salt}:${value}`).digest('hex');
  mockStore.set('protip365.lock.enabled', '1');
  mockStore.set('protip365.lock.salt', salt);
  mockStore.set('protip365.lock.passcode-hash', digest('582941'));
  mockStore.set('protip365.lock.recovery-hash', digest('ABCDEF'));
  expect((await verifyPasscode('582941')).ok).toBe(true);
  expect((await verifyRecoveryKey('ab-cd-ef')).ok).toBe(true);
});

it('Face ID alone protects storage without generating app passcode credentials', async () => {
  expect(await biometricName('ios')).toBe('Face ID');
  expect(await setBiometricEnabled(true, 'Unlock')).toBe(true);
  expect(getLockConfig()).toEqual({enabled:true, passcodeEnabled:false, biometricEnabled:true});
  expect(mockStore.has('protip365.lock.credentials-v1')).toBe(false);
  expect(() => requireDatabaseUnlocked()).toThrow('locked');
  expect(await authenticateBiometric('Unlock')).toBe(true);
  expect(LocalAuthentication.authenticateAsync).toHaveBeenLastCalledWith(expect.objectContaining({disableDeviceFallback:false}));
});
it('adding, changing and removing a passcode preserves independent Face ID', async () => {
  await setBiometricEnabled(true, 'Unlock');
  await enablePasscode('582941');
  await enablePasscode('294815');
  expect(getLockConfig()).toEqual({enabled:true, passcodeEnabled:true, biometricEnabled:true});
  await removePasscode();
  expect(getLockConfig()).toEqual({enabled:true, passcodeEnabled:false, biometricEnabled:true});
  expect((await verifyPasscode('294815')).ok).toBe(false);
  await setBiometricEnabled(false, 'Unlock');
  expect(getLockConfig().enabled).toBe(false);
});
it('turning off Face ID retains a configured passcode', async () => {
  await enablePasscode('582941'); await setBiometricEnabled(true, 'Unlock');
  await setBiometricEnabled(false, 'Unlock');
  expect(getLockConfig()).toEqual({enabled:true, passcodeEnabled:true, biometricEnabled:false});
});
