import {copy, text, CopyKey} from './copy';
import {validData} from './domain';
test('every app caption has Spanish on both stores', () => {
  for (const key of Object.keys(copy) as CopyKey[]) {
    expect(text(key, 'es', 'ios').length).toBeGreaterThan(0);
    expect(text(key, 'es', 'android').length).toBeGreaterThan(0);
  }
  expect(text('storeLoading', 'es', 'ios')).toContain('App Store');
  expect(text('storeLoading', 'es', 'android')).toContain('Google Play');
});
test('Spanish backup language passes validation', () => {
  expect(validData({version:1,onboarded:false,jobs:[],shifts:[],settings:{language:'es',weekStart:1,reminder:false,offset:15,goal:null,name:''}})).toBe(true);
});
