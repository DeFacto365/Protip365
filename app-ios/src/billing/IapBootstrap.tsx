import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import {
  ErrorCode,
  getActiveSubscriptions,
  getAvailablePurchases,
  type ExpoPurchaseError,
  type ProductSubscription,
  type Purchase,
  useIAP,
} from 'expo-iap';

import {
  ENTITLEMENT_ENFORCEMENT_ENABLED,
  LIFETIME_PRODUCT_ID,
  MONTHLY_PRODUCT_ID,
} from './entitlements';
import { entitlementFromStoreSnapshot } from './storeEntitlements';
import { useEntitlementStore } from './entitlementStore';
import { usePurchaseStore } from './purchaseStore';
import {
  type InAppPurchaseClient,
  type PurchaseEntitlement,
  type PurchaseProductId,
  PurchaseFlowError,
  resetInAppPurchaseClient,
  setInAppPurchaseClient,
} from './iap';
import { SerialTaskQueue } from './serialTaskQueue';
import { storeProductIds } from './storeProductIds';

const PURCHASE_TIMEOUT_MS = 2 * 60 * 1000;
const STORE_IDS = storeProductIds(Platform.OS);

interface PendingPurchase {
  productId: PurchaseProductId;
  resolve: (entitlement: PurchaseEntitlement) => void;
  reject: (error: Error) => void;
  timeout: ReturnType<typeof setTimeout>;
}

function purchaseContainsProduct(purchase: Purchase, productId: PurchaseProductId): boolean {
  const ids = productId === MONTHLY_PRODUCT_ID ? STORE_IDS.subscriptions : [STORE_IDS.lifetime];
  return ids.some(id => purchase.productId === id || purchase.ids?.includes(id) === true);
}

function basePlanOfferToken(subscription: ProductSubscription | undefined): string | null {
  if (!subscription || subscription.platform !== 'android') return null;

  const basePlan =
    subscription.subscriptionOfferDetailsAndroid.find((offer) => !offer.offerId) ??
    subscription.subscriptionOfferDetailsAndroid[0];
  if (basePlan?.offerToken) return basePlan.offerToken;

  return (
    subscription.subscriptionOffers.find((offer) => offer.offerTokenAndroid)
      ?.offerTokenAndroid ?? null
  );
}

function fallbackEntitlement(purchase: Purchase): PurchaseEntitlement {
  return entitlementFromStoreSnapshot({
    ownsLifetime: purchaseContainsProduct(purchase, LIFETIME_PRODUCT_ID),
    hasActiveSubscription: purchaseContainsProduct(purchase, MONTHLY_PRODUCT_ID),
  });
}

export function IapBootstrap() {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') return null;
  return <NativeIapBootstrap />;
}

function NativeIapBootstrap() {
  const pendingRef = useRef<PendingPurchase | null>(null);
  const billingQueueRef = useRef<SerialTaskQueue | null>(null);
  const purchaseSuccessRef = useRef<(purchase: Purchase) => void>(() => undefined);
  const purchaseErrorRef = useRef<(error: ExpoPurchaseError) => void>(() => undefined);
  const subscriptionRef = useRef<ProductSubscription | undefined>(undefined);

  if (!billingQueueRef.current) billingQueueRef.current = new SerialTaskQueue();
  const billingQueue = billingQueueRef.current;

  const {
    connected,
    products,
    subscriptions,
    fetchProducts,
    requestPurchase,
    finishTransaction,
  } = useIAP({
    onPurchaseSuccess: (purchase) => purchaseSuccessRef.current(purchase),
    onPurchaseError: (error) => purchaseErrorRef.current(error),
  });

  subscriptionRef.current = subscriptions.find(
    (subscription) => subscription.id === STORE_IDS.monthly
  );

  const settlePending = useCallback(
    (
      productId: PurchaseProductId | null,
      result: { entitlement: PurchaseEntitlement } | { error: Error }
    ) => {
      const pending = pendingRef.current;
      if (!pending || (productId && pending.productId !== productId)) return;

      clearTimeout(pending.timeout);
      pendingRef.current = null;
      if ('entitlement' in result) pending.resolve(result.entitlement);
      else pending.reject(result.error);
    },
    []
  );

  const readStoreEntitlement = useCallback(async (): Promise<PurchaseEntitlement> => {
    const [availablePurchases, activeSubscriptions] = await Promise.all([
      billingQueue.run(() =>
        getAvailablePurchases({ includeSuspendedAndroid: false })
      ),
      billingQueue.run(() => getActiveSubscriptions(STORE_IDS.subscriptions)),
    ]);
    const activeSubscription = activeSubscriptions.find(
      (subscription) =>
        STORE_IDS.subscriptions.includes(subscription.productId) && subscription.isActive
    );

    // Recover acknowledgement when payment completed while the app was closed.
    // Pending and suspended purchases must never be acknowledged or unlocked.
    for (const purchase of availablePurchases) {
      if (purchase.platform === 'android' && purchase.purchaseState === 'purchased' && !('isSuspendedAndroid' in purchase && purchase.isSuspendedAndroid) &&
          (purchaseContainsProduct(purchase, LIFETIME_PRODUCT_ID) || purchaseContainsProduct(purchase, MONTHLY_PRODUCT_ID)) &&
          'isAcknowledgedAndroid' in purchase && purchase.isAcknowledgedAndroid === false) {
        await billingQueue.run(() => finishTransaction({purchase, isConsumable: false}));
      }
    }

    return entitlementFromStoreSnapshot({
      ownsLifetime: availablePurchases.some(
        (purchase) =>
          purchase.purchaseState === 'purchased' &&
          purchaseContainsProduct(purchase, LIFETIME_PRODUCT_ID)
      ),
      hasActiveSubscription: Boolean(activeSubscription),
      subscriptionExpirationDateMs: activeSubscription?.expirationDateIOS,
    });
  }, [billingQueue, finishTransaction]);

  const client = useMemo<InAppPurchaseClient>(
    () => ({
      purchase: (productId) =>
        new Promise<PurchaseEntitlement>((resolve, reject) => {
          if (!connected) {
            reject(new PurchaseFlowError('iap_store_unavailable'));
            return;
          }
          if (pendingRef.current) {
            reject(new PurchaseFlowError('iap_busy'));
            return;
          }

          const timeout = setTimeout(() => {
            settlePending(productId, {
              error: new PurchaseFlowError('iap_store_unavailable'),
            });
          }, PURCHASE_TIMEOUT_MS);
          pendingRef.current = { productId, resolve, reject, timeout };

          const launchPurchase = async () => {
            try {
              if (productId === LIFETIME_PRODUCT_ID) {
                await billingQueue.run(() =>
                  requestPurchase({
                    request: {
                      apple: { sku: productId },
                      google: { skus: [productId] },
                    },
                    type: 'in-app',
                  })
                );
                return;
              }

              const offerToken = basePlanOfferToken(subscriptionRef.current);
              if (Platform.OS === 'android' && !offerToken) {
                throw new PurchaseFlowError('iap_product_unavailable');
              }
              await billingQueue.run(() =>
                requestPurchase({
                  request: {
                    apple: { sku: STORE_IDS.monthly },
                    google: {
                      skus: [productId],
                      subscriptionOffers: offerToken
                        ? [{ sku: productId, offerToken }]
                        : [],
                    },
                  },
                  type: 'subs',
                })
              );
            } catch (error) {
              settlePending(productId, {
                error:
                  error instanceof PurchaseFlowError
                    ? error
                    : new PurchaseFlowError('iap_store_unavailable'),
              });
            }
          };

          void launchPurchase();
        }),
      restore: readStoreEntitlement,
    }),
    [billingQueue, connected, readStoreEntitlement, requestPurchase, settlePending]
  );

  purchaseSuccessRef.current = (purchase) => {
    const knownProductId = purchaseContainsProduct(purchase, LIFETIME_PRODUCT_ID)
      ? LIFETIME_PRODUCT_ID
      : purchaseContainsProduct(purchase, MONTHLY_PRODUCT_ID)
        ? MONTHLY_PRODUCT_ID
        : null;
    if (!knownProductId) return;

    if (purchase.purchaseState === 'pending') {
      settlePending(knownProductId, {
        error: new PurchaseFlowError('iap_pending'),
      });
      return;
    }
    if (purchase.purchaseState !== 'purchased' || ('isSuspendedAndroid' in purchase && purchase.isSuspendedAndroid)) {
      settlePending(knownProductId, {
        error: new PurchaseFlowError('iap_store_unavailable'),
      });
      return;
    }

    void (async () => {
      let entitlement: PurchaseEntitlement;
      try {
        entitlement = await readStoreEntitlement();
      } catch {
        entitlement = fallbackEntitlement(purchase);
      }

      useEntitlementStore.getState().applyStoreEntitlement(entitlement);
      try {
        await billingQueue.run(() =>
          finishTransaction({ purchase, isConsumable: false })
        );
        settlePending(knownProductId, { entitlement });
      } catch {
        settlePending(knownProductId, {
          error: new PurchaseFlowError('iap_store_unavailable'),
        });
      }
    })();
  };

  purchaseErrorRef.current = (error) => {
    settlePending(null, {
      error: new PurchaseFlowError(
        error.code === ErrorCode.UserCancelled
          ? 'iap_cancelled'
          : 'iap_store_unavailable'
      ),
    });
  };

  useEffect(() => {
    if (!connected) return;
    void Promise.allSettled([
      billingQueue.run(() =>
        fetchProducts({ skus: [LIFETIME_PRODUCT_ID], type: 'in-app' })
      ),
      billingQueue.run(() =>
        fetchProducts({ skus: [STORE_IDS.monthly], type: 'subs' })
      ),
    ]);
  }, [billingQueue, connected, fetchProducts]);

  useEffect(() => {
    const lifetimeProduct = products.find(
      (product) => product.id === LIFETIME_PRODUCT_ID
    );
    const monthlyProduct = subscriptions.find(
      (subscription) => subscription.id === STORE_IDS.monthly
    );
    const offerToken = basePlanOfferToken(monthlyProduct);
    const ready =
      ENTITLEMENT_ENFORCEMENT_ENABLED &&
      connected &&
      Boolean(lifetimeProduct) &&
      Boolean(monthlyProduct) &&
      (Platform.OS !== 'android' || Boolean(offerToken));

    usePurchaseStore.getState().setCatalog(ready, {
      ...(lifetimeProduct
        ? { [LIFETIME_PRODUCT_ID]: lifetimeProduct.displayPrice }
        : {}),
      ...(monthlyProduct
        ? { [MONTHLY_PRODUCT_ID]: monthlyProduct.displayPrice }
        : {}),
    });
  }, [connected, products, subscriptions]);

  useEffect(() => {
    if (!connected || !ENTITLEMENT_ENFORCEMENT_ENABLED) {
      resetInAppPurchaseClient();
      return;
    }

    setInAppPurchaseClient(client);
    return () => resetInAppPurchaseClient();
  }, [client, connected]);

  useEffect(() => {
    if (!connected) return;

    const syncEntitlement = async () => {
      try {
        const entitlement = await client.restore();
        useEntitlementStore.getState().applyStoreEntitlement(entitlement);
      } catch {
        // Keep the last verified local entitlement when the store is offline.
      }
    };

    void syncEntitlement();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void syncEntitlement();
    });
    return () => subscription.remove();
  }, [client, connected]);

  useEffect(
    () => () => {
      const pending = pendingRef.current;
      if (pending) {
        clearTimeout(pending.timeout);
        pending.reject(new PurchaseFlowError('iap_store_unavailable'));
        pendingRef.current = null;
      }
      usePurchaseStore.getState().reset();
    },
    []
  );

  return null;
}
