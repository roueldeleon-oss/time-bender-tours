/**
 * IAPPurchase.js — Platform-aware in-app purchase utility.
 *
 * SETUP REQUIRED before native IAP works:
 *   1. npm install @capgo/capacitor-purchases && npx cap sync
 *   2. Create products in App Store Connect (match store_sku_ios in Product entity)
 *   3. Create products in Google Play Console (match store_sku_android in Product entity)
 *   4. Set secrets in Dashboard > Settings > Environment Variables:
 *        APPLE_IAP_SHARED_SECRET
 *        GOOGLE_PLAY_SERVICE_ACCOUNT_KEY
 *
 * Usage:
 *   import { purchaseProduct, restorePurchases } from '@/components/utils/IAPPurchase';
 *   const result = await purchaseProduct(storeSku);
 *   if (result.success) { // entitlement granted, refresh user }
 */

import { Platform } from '@/components/utils/NativePlugins';
import { validateMobilePurchase } from '@/functions/validateMobilePurchase';

/**
 * Initiate a native IAP purchase for a given SKU.
 * On native: triggers native payment sheet (StoreKit / Google Play Billing).
 * On web: returns an error — use CheckoutButton + Stripe instead.
 *
 * @param {string} storeSku - Platform SKU (store_sku_ios or store_sku_android from Product entity)
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export async function purchaseProduct(storeSku) {
  if (!Platform.isNative()) {
    return { success: false, error: 'Native IAP only — use Stripe checkout for web purchases.' };
  }

  // Requires @capgo/capacitor-purchases plugin
  const Purchases = window.Capacitor?.Plugins?.CapacitorPurchases;
  if (!Purchases) {
    console.error('[IAPPurchase] Plugin not found. Run: npm install @capgo/capacitor-purchases && npx cap sync');
    return { success: false, error: 'In-app purchase plugin not available. Please update the app.' };
  }

  try {
    // 1. Fetch product details from store
    const { products } = await Purchases.getProducts({ productIdentifiers: [storeSku] });
    if (!products || products.length === 0) {
      return { success: false, error: `Product "${storeSku}" not found in store. Check App Store Connect / Play Console.` };
    }

    // 2. Trigger native payment sheet — user completes or cancels here
    const purchaseResult = await Purchases.purchaseProduct({ productIdentifier: storeSku });

    if (!purchaseResult || purchaseResult.userCancelled) {
      return { success: false, error: 'Purchase cancelled' };
    }

    // 3. Validate receipt server-side and grant entitlement
    const platform = Platform.isIOS() ? 'ios' : 'android';
    const response = await validateMobilePurchase({
      platform,
      store_sku: storeSku,
      transaction_id: Platform.isIOS()
        ? purchaseResult.transaction?.transactionIdentifier
        : purchaseResult.orderId,
      receipt: Platform.isIOS() ? purchaseResult.receipt : null,
      purchase_token: Platform.isAndroid() ? purchaseResult.purchaseToken : null,
    });

    if (response?.data?.success) {
      return { success: true };
    }
    return { success: false, error: response?.data?.error || 'Server validation failed' };

  } catch (error) {
    // User cancellation throws on some plugin versions — treat gracefully
    if (error.message?.toLowerCase().includes('cancel')) {
      return { success: false, error: 'Purchase cancelled' };
    }
    console.error('[IAPPurchase] Purchase error:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Restore previous purchases (required button by App Store guidelines).
 * @returns {Promise<{ success: boolean, count?: number, error?: string }>}
 */
export async function restorePurchases() {
  if (!Platform.isNative()) {
    return { success: false, error: 'Restore only available on native app' };
  }

  const Purchases = window.Capacitor?.Plugins?.CapacitorPurchases;
  if (!Purchases) {
    return { success: false, error: 'IAP plugin not available' };
  }

  try {
    const { transactions } = await Purchases.restoreCompletedTransactions();
    // Re-validate each restored transaction
    for (const tx of (transactions || [])) {
      const platform = Platform.isIOS() ? 'ios' : 'android';
      await validateMobilePurchase({
        platform,
        store_sku: tx.productIdentifier || tx.productId,
        transaction_id: tx.transactionIdentifier || tx.orderId,
        receipt: Platform.isIOS() ? tx.receipt : null,
        purchase_token: Platform.isAndroid() ? tx.purchaseToken : null,
      }).catch(err => console.warn('[IAPPurchase] Restore validation error:', err.message));
    }
    return { success: true, count: transactions?.length || 0 };
  } catch (error) {
    console.error('[IAPPurchase] Restore error:', error.message);
    return { success: false, error: error.message };
  }
}