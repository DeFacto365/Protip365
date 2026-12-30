import { LIFETIME_PRODUCT_ID, MONTHLY_PRODUCT_ID } from './entitlements';

export function storeProductIds(platform: string) {
  const monthly = platform === 'ios' ? 'com.protip365.premium.monthly' : MONTHLY_PRODUCT_ID;
  return {
    lifetime: LIFETIME_PRODUCT_ID,
    monthly,
    // Existing annual customers retain access; the new paywall sells monthly/lifetime only.
    subscriptions: platform === 'ios' ? [monthly, 'com.protip365.premium.yearly'] : [monthly],
  };
}
