# MQ Perfume Firestore Security Specification

## 1. Data Invariants
1. **Owner & Staff RBAC**: Only verified email `tranquang1420510@gmail.com` (Owner) or users listed in `/staff_roles/{uid}` with `role in ['owner', 'staff']` and `email_verified == true` can manage products, read all orders, read analytics events, or update order statuses. Only `owner` can manage `staff_roles`, `staff_invites`, and `settings`.
2. **PII Isolation**: Customer PII (`orders`, `users`) is strictly gated. Non-staff users can never `list` `/orders` or `/users` across accounts. A user can only read their own `/users/{uid}` and orders where `resource.data.customerUid == request.auth.uid`. Public order tracking uses `/order_tracking/{orderCode}` which stores zero PII and disallows `list`.
3. **Order Lifecycle Integrity**: Newly created orders must have `status == 'cho_xac_nhan'`, positive `totalAmount` and `totalQuantity`, and valid `paymentMethod`. Non-staff users cannot mark orders `da_giao` or `da_xac_nhan`, and cannot forge `isSampleData: true`.
4. **Immutable Audit Fields & Server Timestamps**: `createdAt` and `updatedAt` are enforced against `request.time` on create/update; `createdAt` and `customerUid` / `orderCode` are immutable after creation.
5. **Analytics Data Purity**: `analytics_events` cannot be read (`get`/`list`) by non-staff users, and unprivileged writes cannot set `isSampleData: true`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `list` on `/orders` (PII scraping).
2. Signed-in customer `get` on another customer's `/orders/{otherOrderId}`.
3. Unverified email user claiming `/staff_roles/{uid}` with `role: 'owner'`.
4. Non-invited customer creating `/staff_roles/{uid}` with `role: 'staff'`.
5. Customer creating an order with `status: 'da_giao'` (status shortcutting).
6. Customer creating an order with `isSampleData: true` (analytics poisoning).
7. Customer updating an existing order's `totalAmount` to `0` or `status` to `'da_xac_nhan'`.
8. Non-staff user creating/updating `/products/{id}` with shadow field `hacked: true`.
9. Unauthenticated user `list` on `/analytics_events` or `/order_tracking`.
10. User writing a 10KB string into `{orderId}` document ID or `customerName`.
11. Staff (`role: 'staff'`) modifying `/settings/store` or deleting `/staff_roles/{ownerUid}`.
12. Review creation with `userId` set to another user's UID or `rating: 99`.
