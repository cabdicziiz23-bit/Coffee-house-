# COFFEE HOUSE Security Specification

## 1. Data Invariants
1. **Menu Integrity**: Only verified admins (`isAdmin()`) can create, update, or delete `/products/{productId}`. All product names, Somali translations, categories, positive prices, and bounded string lengths are validated via `isValidProduct(data)`.
2. **PII Isolation**: `/users/{userId}` contains `email`, `phone`, and `defaultAddress`. Only the profile owner (`request.auth.uid == userId`) or an admin (`isAdmin()`) may `get` or `list` user documents. Blanket `isSignedIn()` reads are forbidden.
3. **No Self-Assigned Privileges**: Users creating `/users/{userId}` must supply `role == 'customer'` and `userId == request.auth.uid`. Customers cannot modify their own `role` field on update.
4. **Order Ownership & State Locking**: A verified user creating `/orders/{orderId}` must set `userId == request.auth.uid`, `status == 'placed'`, and `createdAt == request.time`. Customers may only cancel their own order while `status == 'placed'`. Once an order moves to `'preparing'`, `'ready'`, `'out_for_delivery'`, `'completed'`, or `'cancelled'`, customers cannot modify it; only `isAdmin()` may manage fulfillment transitions.
5. **Email Spoofing Guard**: Bootstrapped admin email checks require both `request.auth.token.email == 'cabdicziiz23@gmail.com'` AND `request.auth.token.email_verified == true`.
6. **Temporal Integrity**: `createdAt` is locked to `request.time` on creation and immutable on updates; `updatedAt` is locked to `request.time` on creation and updates.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return `PERMISSION_DENIED`)
1. **Unauthenticated product creation**: Anonymous write to `/products/evil_espresso`.
2. **Non-admin product price tamper**: Customer attempts `update` on `/products/{id}` changing `price` to `0.01`.
3. **Self-assigned admin role on signup**: Customer writes `/users/{uid}` with `role: 'admin'`.
4. **Privilege escalation on profile update**: Customer updates `/users/{uid}` adding `role: 'admin'`.
5. **Cross-user PII scraping (`get`)**: User A tries `getDoc(/users/{userB})`.
6. **Cross-user PII scraping (`list`)**: User A queries `collection(db, 'users')` without admin rights.
7. **Shadow field injection**: User creates `/orders/{id}` with extra ghost field `isFreeOverride: true`.
8. **Forged order owner**: User A creates `/orders/{id}` with `userId: userB`.
9. **Bypass initial order state**: User A creates `/orders/{id}` with `status: 'completed'` and `paymentStatus: 'paid'`.
10. **Customer self-completing order**: User A updates `/orders/{id}` setting `status: 'completed'`.
11. **ID poisoning**: Writing `/orders/<1500-char-id>` or invalid characters `../admin`.
12. **Unverified email admin spoof**: User with `email: 'cabdicziiz23@gmail.com'` and `email_verified: false` tries to list `/orders`.
