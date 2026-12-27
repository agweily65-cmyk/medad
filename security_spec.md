# Midad Firestore Security Specification

## 1. Data Invariants
- Public visitors can read only `published` articles, `published` books, `approved` comments, and `settings/public`.
- Visitors can submit comments only with `status == 'pending'`, no PII email field, and `createdAt == request.time`.
- Visitors can submit contact messages (`contact_messages`) with `status == 'unread'` and `createdAt == request.time`, and newsletter subscriptions (`newsletter`) with `createdAt == request.time`, but CANNOT read, list, update, or delete either PII collection.
- Only verified admins (`request.auth.token.email == 'agweily65@gmail.com' && request.auth.token.email_verified == true` or existing `/admins/{uid}` document with verified email) can create, update, or delete articles, books, settings, approve/delete comments, and read/manage `contact_messages` and `newsletter`.
- All document IDs are validated against `^[a-zA-Z0-9_\-]+$` and bounded to 128 chars.
- Every string field has strict `.size()` bounds and arrays are strictly bounded (`keywords <= 8`, `quotes <= 5`).

## 2. The "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated write to `/articles/art-1` (modifying or injecting an article).
2. Unverified admin email spoof writing to `/settings/public`.
3. Shadow field injection `{ isVerified: true }` on `/comments/c1`.
4. Pre-approved comment creation `{ status: 'approved' }` by a visitor.
5. Client-forged `createdAt` timestamp on `/contact_messages/m1`.
6. Public `list` query on `/contact_messages` without admin auth.
7. Public `get` or `list` query on `/newsletter` without admin auth.
8. Non-admin reading a `draft` article (`status == 'draft'`).
9. Non-admin reading a `pending` comment (`status == 'pending'`).
10. Over-long `body` (> 1500 chars) on `/comments/c2`.
11. Invalid path ID poisoning (`../../../evil` or >128 chars) on `/books/{bookId}`.
12. Privilege escalation attempt writing to `/admins/{uid}` from the client.
