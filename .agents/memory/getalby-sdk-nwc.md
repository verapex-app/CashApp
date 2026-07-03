---
name: Getalby SDK NWC usage
description: How to correctly import and use NWCClient from @getalby/sdk for server-side Nostr Wallet Connect (Alby Hub) invoice creation and lookup.
---

`@getalby/sdk`'s root export does NOT include `NWCClient` directly. It is exported as a namespace:

```ts
import { nwc } from "@getalby/sdk";
const { NWCClient } = nwc;
```

Importing `{ NWCClient }` directly from `@getalby/sdk` compiles fine under TypeScript but fails at runtime with "NWCClient is not a constructor" (checked against sdk v3.9.0).

Key NWCClient methods used for a Lightning payment-link app:
- `new NWCClient({ nostrWalletConnectUrl })` — construct from an `NWC_URL` secret (never expose to frontend).
- `makeInvoice({ amount, description, expiry })` — amount is in **millisats**, not sats (multiply sats by 1000).
- `lookupInvoice({ payment_hash, invoice })` — returns `state: "settled" | "pending" | "failed"` plus `expires_at` (unix seconds) for expiry checks.

**Why:** discovered via type inspection of the installed package after a runtime failure; the .d.ts file confirms `export * as nwc from "./NWCClient"`.
**How to apply:** any future Alby/NWC integration in this or other repls should use the namespaced import form above.
