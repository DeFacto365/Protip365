import {copy, text, type CopyKey} from '../../copy';
import {subscriptionManagementUrl} from '../storePresentation';

describe('store-specific purchase presentation', () => {
  it.each(['fr', 'en'] as const)('preserves every Android translation in %s', language => {
    for (const key of Object.keys(copy) as CopyKey[]) {
      expect(text(key, language, 'android')).toBe(copy[key][language === 'fr' ? 0 : 1]);
    }
  });

  it.each(['fr', 'en'] as const)('uses Apple billing messages in %s without changing product labels', language => {
    for (const key of ['renewalTerms', 'storeLoading', 'noPurchases', 'purchasePending', 'storeUnavailable'] as const) {
      expect(text(key, language, 'ios')).not.toMatch(/Google Play/);
      expect(text(key, language, 'ios')).toMatch(/Apple|App Store/);
    }
    expect(text('monthly', language, 'ios')).toBe(text('monthly', language, 'android'));
    expect(text('lifetime', language, 'ios')).toBe(text('lifetime', language, 'android'));
  });

  it('routes subscription management to the purchasing store', () => {
    expect(subscriptionManagementUrl('ios')).toBe('https://apps.apple.com/account/subscriptions');
    expect(subscriptionManagementUrl('android')).toBe('https://play.google.com/store/account/subscriptions?package=com.defacto365.protip365&sku=monthly');
  });
});
