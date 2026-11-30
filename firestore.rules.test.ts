/**
 * Security Rules Verification Spec for MQ Perfume ("Dirty Dozen" Test Suite)
 * Run with @firebase/rules-unit-testing when Firebase Emulator is running.
 */
export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated list on /orders (PII leak)', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Customer A reading Customer B /orders/{id}', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unverified user creating /staff_roles/{uid} as owner', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Customer without invite creating /staff_roles/{uid} as staff', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Customer creating order with status da_giao', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Customer creating order with isSampleData: true', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Customer mutating order totalAmount or status', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Non-staff writing /products/{id} with shadow field', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Public list on /analytics_events or /order_tracking', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Oversized 10KB document ID or customerName payload', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Staff modifying /settings/store or deleting owner role', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Review spoofing userId or out-of-range rating 99', expected: 'PERMISSION_DENIED' },
] as const;
