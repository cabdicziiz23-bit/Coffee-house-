# COFFEE HOUSE — Specialty Coffee Shop Ordering & Management App

A luxury specialty coffee shop storefront, ordering system, customer loyalty portal, and admin console built with React, TypeScript, Tailwind CSS, and Firebase (Authentication, Cloud Firestore, and Firebase Storage).

## Features
- **Luxury Brand Design**: Brown, black, cream, and brushed gold aesthetic with Playfair Display & Plus Jakarta Sans typography.
- **Bilingual Support (`EN` / `SO`)**: Instant English and Somali switching across navigation, menu items, checkout, order tracking, and admin console.
- **Menu & Merchandising**: Searchable catalog across 7 categories (`Espresso`, `Cappuccino`, `Latte`, `Mocha`, `Iced Coffee`, `Tea`, `Snacks & Desserts`), featured items, popular drinks, and special offers (`GOLD15`, `SHAAH10`).
- **Ordering & Live Tracking**: Slide-over bag, quantity steppers, delivery or pickup selection, Cash / Online Card / EVC Plus payment options, and real-time order status tracking.
- **Customer Account**: Google Sign-In + Email/Password login/register, profile editor, order history, and favorite products.
- **Admin Dashboard**: Sales statistics, category revenue breakdown, add/edit/delete products, inline price updates, Firebase Storage image uploads, order fulfillment management, and customer/admin role management.

## Setup Instructions
1. **Firebase Project**: Provisioned via `firebase-applet-config.json`.
2. **Firestore Security Rules**: Deploy `firestore.rules` (enforces admin-only product writes, PII isolation, and order state locking).
3. **Firebase Storage Rules**: Deploy `storage.rules` via `firebase deploy --only storage` to allow authenticated product image uploads.
4. **Email/Password Authentication (Optional)**: Google Sign-In works immediately. To enable Email/Password registration, enable the **Email/Password** provider in Firebase Console → Authentication → Sign-in method.
5. **Online Payment Integration**: Checkout is structured for Stripe / EVC Plus merchant webhooks; update server webhooks to set `paymentStatus: 'paid'` upon payment capture.

## Local Development
```bash
npm install
npm run dev
npm run build
```
