import { storeProductIds } from '../storeProductIds';

test('iOS uses the approved Apple catalog and restores existing annual subscriptions', () => {
  expect(storeProductIds('ios')).toEqual({
    lifetime: 'lifetime_unlock',
    monthly: 'com.protip365.premium.monthly',
    subscriptions: ['com.protip365.premium.monthly', 'com.protip365.premium.yearly'],
  });
});

test('Android keeps its submitted product identifiers', () => {
  expect(storeProductIds('android')).toEqual({
    lifetime: 'lifetime_unlock', monthly: 'monthly', subscriptions: ['monthly'],
  });
});
