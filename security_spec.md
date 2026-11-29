# X.MAX Firestore Security Specification

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched returns `PERMISSION_DENIED`.
2. **Verified Identity**: Admin and Super Admin operations require `request.auth != null && request.auth.token.email_verified == true`.
3. **Zero Public Admin Self-Registration**: Only the bootstrapped initial Super Admin (`hydrayashas@gmail.com`) or holders of an unexpired, unaccepted `admin_invitations` document matching `request.auth.token.email` can initialize an `/admin_users/{uid}` document.
4. **No Self-Privilege Escalation**: A `role == 'admin'` user can NEVER update `/admin_users/{uid}` (neither their own `role`, `status`, nor `permissions`) and NEVER read `/admin_invitations`.
5. **Last Active Super Admin Guard**: Demoting, suspending, revoking, or deleting an active `super_admin` is allowed ONLY if `/system_governance/super_admin_registry` is updated atomically in the same transaction AND its resulting `activeCount >= 1`.
6. **Immutable Audit Trail**: `activity_logs` records can be created by active admins/super-admins (with `actorUid == request.auth.uid`), never edited or deleted.
7. **Strict Module Permission Enforcement**: Module collections (`customers`, `inquiries`, `orders`, `quotations`, `projects`, `reports`, `services`, `pricing_packages`, `website_content`, `settings`) enforce per-operation checks (`view`, `create`, `edit`, `delete`) in `firestore.rules`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Public Unauthenticated Read on Customers**: `GET /customers/{id}` with `auth = null` -> DENIED.
2. **Public Self-Signup as Super Admin**: `CREATE /admin_users/{uid}` with `role: 'super_admin'` and no invite doc / wrong email -> DENIED.
3. **Admin Self-Permission Escalation**: `UPDATE /admin_users/{ownUid}` by an `'admin'` modifying `permissions.admin_management.edit = true` -> DENIED.
4. **Admin Self-Role Escalation**: `UPDATE /admin_users/{ownUid}` by an `'admin'` setting `role: 'super_admin'` -> DENIED.
5. **Delete Last Super Admin**: `DELETE /admin_users/{lastSaUid}` or setting `activeCount = 0` on `/system_governance/super_admin_registry` -> DENIED.
6. **Demote Last Super Admin Without Decrement / Keeping >= 1**: `UPDATE /admin_users/{lastSaUid}` setting `role = 'admin'` when `registry.activeCount == 1` -> DENIED.
7. **Spoofed Unverified Email Admin Check**: Auth token with `email = 'hydrayashas@gmail.com'` and `email_verified = false` -> DENIED.
8. **Shadow Field Injection on Public Inquiry**: `CREATE /inquiries/{id}` with valid inquiry fields + extra shadow key `isApprovedByAdmin: true` -> DENIED.
9. **Spoofed Quotation Status on Public Submit**: `CREATE /quotations/{id}` anonymously with `status: 'approved'` instead of `'submitted'` -> DENIED.
10. **Audit Log Tampering**: `UPDATE` or `DELETE` on `/activity_logs/{id}` even by a Super Admin -> DENIED.
11. **Client Timestamp Forgery**: `CREATE /inquiries/{id}` with `createdAt` not matching `request.time` -> DENIED.
12. **Oversized Document ID Poisoning**: `CREATE /services/{200-char-junk-id}` failing `isValidId()` -> DENIED.
