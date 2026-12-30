export function subscriptionManagementUrl(platform: string): string {
  return platform === 'ios'
    ? 'https://apps.apple.com/account/subscriptions'
    : 'https://play.google.com/store/account/subscriptions?package=com.defacto365.protip365&sku=monthly';
}
