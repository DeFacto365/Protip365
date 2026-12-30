jest.mock('../language', () => ({getLanguage: () => 'en'}));
import React from 'react';
jest.mock('../KeyboardDismissBar', () => ({KeyboardDismissBar: () => null}));
const mockState: {currentState: string; listener?: (state: string) => void} = {currentState: 'active'};
let mockBiometricActive = false;
let mockPasscodeEnabled = true;
jest.mock('react-native', () => ({Keyboard:{dismiss:jest.fn()}, KeyboardAvoidingView:'KeyboardAvoidingView', Platform: {OS:'android'}, AppState: {get currentState() {return mockState.currentState;}, addEventListener: (_: string, listener: (state: string) => void) => {mockState.listener = listener; return {remove() {}};}}, View: 'View', TextInput: 'TextInput', ActivityIndicator: 'Spinner'}));
jest.mock('../ui', () => ({C: {}, Txt: 'Txt', Button: 'Button'}));
jest.mock('../storage', () => ({closeForLock: jest.fn(async () => {})}));
jest.mock('./appLock', () => ({biometricName: async () => 'Biometrics / Biométrie', getLockConfig: () => ({enabled: true, passcodeEnabled:mockPasscodeEnabled, biometricEnabled: true}), setDatabaseUnlocked: jest.fn(), verifyPasscode: jest.fn(async () => ({ok: true, remainingSeconds: 0})), verifyRecoveryKey: jest.fn(), authenticateBiometric: jest.fn(async () => true), isBiometricAuthenticationActive: () => mockBiometricActive}));
import {LockGate} from './LockGate';
import {authenticateBiometric, setDatabaseUnlocked} from './appLock';
const {act, create} = require('react-test-renderer');
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let tree: any;
beforeEach(async () => {jest.clearAllMocks(); mockState.currentState = 'active'; mockBiometricActive = false; mockPasscodeEnabled = true; await act(async () => {tree = create(React.createElement(LockGate, null, React.createElement('PrivateRecords')));});});
afterEach(async () => {await act(async () => tree.unmount());});
const state = async (value: string) => {await act(async () => {mockState.currentState = value; mockState.listener?.(value);});};
it('hides records until unlock and revokes access on background', async () => {
  expect(tree.root.findAllByType('PrivateRecords')).toHaveLength(0);
  await act(async () => tree.root.findByProps({label: 'Unlock'}).props.onPress());
  expect(tree.root.findAllByType('PrivateRecords')).toHaveLength(1);
  await state('background');
  expect(tree.root.findAllByType('PrivateRecords')).toHaveLength(0);
  expect(setDatabaseUnlocked).toHaveBeenLastCalledWith(false);
});
it('accepts successful biometrics after the system prompt becomes active again', async () => {
  jest.mocked(authenticateBiometric).mockImplementationOnce(async () => {mockBiometricActive = true; mockState.currentState = 'inactive'; mockState.listener?.('inactive'); mockBiometricActive = false; return true;});
  await act(async () => tree.root.findByProps({label: 'Biometrics / Biométrie'}).props.onPress());
  expect(tree.root.findAllByType('PrivateRecords')).toHaveLength(0);
  await state('active');
  expect(tree.root.findAllByType('PrivateRecords')).toHaveLength(1);
});
it('rejects a biometric result if the app went into the background during authentication', async () => {
  jest.mocked(authenticateBiometric).mockImplementationOnce(async () => {mockBiometricActive = true; mockState.currentState = 'background'; mockState.listener?.('background'); mockBiometricActive = false; return true;});
  await act(async () => tree.root.findByProps({label: 'Biometrics / Biométrie'}).props.onPress());
  await state('active');
  expect(tree.root.findAllByType('PrivateRecords')).toHaveLength(0);
});

it('Biometrics / Biométrie-only lock has no app passcode fields and still gates data', async () => {
  await act(async () => tree.unmount());
  mockPasscodeEnabled = false;
  await act(async () => {tree = create(React.createElement(LockGate, null, React.createElement('PrivateRecords')));});
  expect(tree.root.findAllByType('TextInput')).toHaveLength(0);
  expect(tree.root.findAllByType('PrivateRecords')).toHaveLength(0);
  await act(async () => tree.root.findByProps({label:'Biometrics / Biométrie'}).props.onPress());
  expect(tree.root.findAllByType('PrivateRecords')).toHaveLength(1);
  await state('background');
  expect(tree.root.findAllByType('PrivateRecords')).toHaveLength(0);
});
