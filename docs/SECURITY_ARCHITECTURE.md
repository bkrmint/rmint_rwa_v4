# Security Vertical Boundary Architecture

> Version 1.0 -- February 2026

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [The 4-Layer Security Stack](#2-the-4-layer-security-stack)
3. [Provider Abstraction and Swappability](#3-provider-abstraction-and-swappability)
4. [Role-Based Access Control (RBAC)](#4-role-based-access-control-rbac)
5. [Cookie Security Model](#5-cookie-security-model)
6. [Adding a New Page -- Developer Checklist](#6-adding-a-new-page----developer-checklist)
7. [Swapping Auth Provider -- Migration Guide](#7-swapping-auth-provider----migration-guide)
8. [Security Invariants](#8-security-invariants)

---

## 1. Design Philosophy

### The Problem: Horizontal Scatter

In a typical React + Next.js application, authentication logic tends to spread horizontally across the codebase. Every page component independently calls `useSmartAccountClient()` to get the wallet address, manually constructs `x-wallet-address` headers, adds `if (!address) return null` guards, and handles loading states. This pattern creates several problems:

- **Race conditions**: Components make API calls before the wallet SDK resolves.
- **Inconsistency**: Each component implements slightly different auth-check logic.
- **Tight coupling**: Swapping the auth provider requires touching every feature file.
- **Fragility**: A single missed guard causes an unauthenticated API call.

### The Solution: Vertical Security Boundary

RMINT uses a **vertical security boundary** pattern, inspired by how frameworks like Clerk (`useAuth`), NextAuth (`useSession`), and Supabase (`useUser`) abstract authentication into a single vertical slice that business logic consumes through a stable interface.

The vertical boundary means:

- **Security is a slice, not a layer.** It cuts vertically through the entire stack -- from Edge Runtime to API Gateway to React Context to UI layout -- but is contained within a narrow set of files.
- **Business components are auth-unaware.** Feature components never import from the auth SDK. They call `useAuth()` for state and `authFetch()` for API requests. That is the entire surface area.
- **Provider changes are local.** Swapping Alchemy Account Kit for another provider (Privy, Dynamic, Magic, Turnkey, or a custodial OAuth flow) requires changing 3 files. Zero business logic changes.

### File Ownership Map

```
Security Boundary (change here)          Business Logic (never touches auth SDK)
------------------------------------     ----------------------------------------
src/config.ts                            src/features/**/*.tsx
src/middleware.ts                         src/app/(dashboard)/**/page.tsx
src/lib/cookies.ts                       src/hooks/useScreenCopilot.ts
src/server/plugins/auth.plugin.ts        src/components/**/*.tsx
src/server/plugins/auth.routes.ts
src/providers/AuthProvider.tsx
src/providers/index.tsx
src/hooks/useAuth.ts
src/app/layout.tsx
src/app/(dashboard)/*/layout.tsx
```

---

## 2. The 4-Layer Security Stack

The security boundary is composed of 4 layers, each responsible for a specific stage of the request lifecycle:

```
                          Browser Request
                               |
                    +----------v-----------+
                    | Layer 1: Edge        |  Route-level gate
                    | middleware.ts         |  Cookie presence + HMAC verification
                    +----------+-----------+
                               |
                    +----------v-----------+
                    | Layer 2: API Gateway |  Request-level identity
                    | authPlugin.ts        |  Wallet extraction + DB user lookup
                    | authRoutes.ts        |  Auth endpoints (register/me/logout)
                    +----------+-----------+
                               |
                    +----------v-----------+
                    | Layer 3: Auth Context|  Client-side state
                    | AuthProvider.tsx      |  Centralized context + authFetch
                    | useAuth.ts           |  Consumer hook
                    +----------+-----------+
                               |
                    +----------v-----------+
                    | Layer 4: Layout Guard|  UI-level gate
                    | investor/layout.tsx   |  isReady loading gate
                    | admin/layout.tsx      |  Role-specific rendering
                    +----------+-----------+
                               |
                    +----------v-----------+
                    | Business Logic       |  Auth-unaware
                    | Feature components   |  Uses useAuth() + authFetch()
                    +----------+-----------+
```

### Layer 1: Edge Middleware

**File:** `src/middleware.ts`

The middleware runs on Vercel's Edge Runtime (or Next.js edge) before any page renders. It is the first line of defense.

**Responsibilities:**
- Skip API routes (handled by Layer 2) and public paths (login, onboarding).
- Verify the `alchemy-account-state` cookie exists (session presence).
- Verify the `rmint-platform-role` cookie has a valid HMAC signature.
- Enforce the route-to-role mapping: `/investor/*` requires `role=investor`, `/admin/*` requires `role=admin`, etc.
- Redirect unauthorized users to `/auth/login`.
- Allow `godmode` role to access any route.

**Route Protection Matrix:**

| Path Prefix    | Required Role            |
|----------------|--------------------------|
| `/investor/*`  | `investor` or `godmode`  |
| `/chef/*`      | `chef` or `godmode`      |
| `/admin/*`     | `admin` or `godmode`     |
| `/godmode/*`   | `godmode`                |
| `/compliance/*`| `compliance` or `godmode`|
| `/auth/*`      | Public                   |
| `/onboarding*` | Public                   |
| `/api/*`       | Skipped (Layer 2)        |

**Key code -- HMAC verification in Edge Runtime:**

```typescript
// middleware.ts uses Web Crypto API (Edge-compatible)
async function hmacSign(value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(COOKIE_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
```

### Layer 2: API Gateway

**Files:** `src/server/plugins/auth.plugin.ts`, `src/server/plugins/auth.routes.ts`

Every API request passes through ElysiaJS. The `authPlugin` is a scoped derive plugin that extracts the authenticated user before the route handler executes.

**Identity Resolution Order:**
1. Check the `x-wallet-address` request header (set by `authFetch` on the client).
2. Fall back to parsing the `alchemy-account-state` cookie for a wallet address.
3. Look up the user in PostgreSQL by wallet address.
4. Throw `UNAUTHORIZED` if any step fails.

**Auth Endpoints** (`authRoutes.ts`):

| Endpoint             | Method | Purpose                                       |
|----------------------|--------|-----------------------------------------------|
| `/api/auth/register` | POST   | Create user, set role cookie, return user      |
| `/api/auth/me`       | GET    | Fetch current user, refresh role cookie        |
| `/api/auth/logout`   | POST   | Clear all auth cookies                         |
| `/api/auth/onboarding`| POST  | Assign role after onboarding, update cookie    |

**HTTP Status Code Contract:**

| Status | Meaning                              | Client Action         |
|--------|--------------------------------------|-----------------------|
| 200    | Authenticated, user returned         | Populate context      |
| 201    | New user registered                  | Redirect to onboarding|
| 401    | No session / no wallet address       | Clear state, re-login |
| 403    | Account banned or suspended          | Show error            |
| 404    | Wallet not registered                | Auto-register         |

### Layer 3: Auth Context

**Files:** `src/providers/AuthProvider.tsx`, `src/hooks/useAuth.ts`

This is the heart of the vertical boundary on the client side. A single React Context encapsulates all interactions with the auth SDK.

**The `AuthContextValue` Interface -- The Stable Contract:**

```typescript
export interface AuthContextValue {
  user: AuthUser | null;            // DB user record
  walletAddress: string | undefined; // ERC-4337 smart account address
  isAuthenticated: boolean;          // alchemyUser && user both present
  isReady: boolean;                  // Initial fetch complete, safe to render
  isLoading: boolean;                // Fetch in progress
  isNewUser: boolean;                // User needs onboarding
  error: string | null;              // Last error message
  logout: () => Promise<void>;       // Clear all state + cookies + redirect
  refreshUser: () => Promise<AuthUser | null>; // Re-fetch from /api/auth/me
  authFetch: (url: string, options?: RequestInit) => Promise<Response>;
}
```

This interface is the contract between security infrastructure and business logic. As long as this interface is maintained, the underlying auth provider can be swapped freely.

**The `authFetch` Utility:**

```typescript
const authFetch = useCallback(
  async (url: string, options?: RequestInit): Promise<Response> => {
    const headers = new Headers(options?.headers);
    if (address) {
      headers.set("x-wallet-address", address);
    }
    return fetch(url, { ...options, headers });
  },
  [address],
);
```

Every API call from business logic goes through `authFetch`. This ensures:
- The `x-wallet-address` header is always injected automatically.
- No component needs to know how identity is transmitted to the server.
- If the identity mechanism changes (e.g., to a JWT Bearer token), only this function changes.

**Lifecycle State Machine:**

```
  App Boot
     |
     v
  alchemyUser = null, address = null
  isLoading = true, hasFetched = false
     |
     |-- Alchemy SDK resolves session from cookie
     v
  alchemyUser = {...}, address = "0x..."
     |
     |-- fetchMe(address) -> /api/auth/me
     v
  (a) 200: user found -> setUser(data.user), isReady = true
  (b) 404: new user   -> register(address, email), isReady = true
  (c) 401: no session  -> user = null, isReady = true
```

### Layer 4: Role Layout Guards

**Files:** `src/app/(dashboard)/investor/layout.tsx`, `src/app/(dashboard)/admin/layout.tsx`, `src/app/(dashboard)/chef/layout.tsx`

Each role's dashboard layout acts as the final gate before rendering business components.

**The `isReady` Gate Pattern:**

```typescript
function InvestorLayoutInner({ children }: { children: ReactNode }) {
  const { isReady, isLoading } = useAuth();

  if (!isReady && isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return <div>{children}</div>;
}
```

This gate guarantees that by the time any child page component renders:
- `walletAddress` is resolved (not `undefined`).
- `user` is populated from the database (or `null` for unauthenticated).
- `authFetch` has a valid address to inject.
- No `if (!address) return null` guards are needed in feature components.

---

## 3. Provider Abstraction and Swappability

### The Provider Firewall

Alchemy SDK imports are restricted to three tiers:

**Tier 1 -- Core Identity (4 files).** These are the only files that use Alchemy for auth state (wallet address, session, login/logout). Swapping providers means rewriting these:

| File                            | What It Imports                                        |
|---------------------------------|--------------------------------------------------------|
| `src/config.ts`                 | `createConfig`, `cookieStorage`, chain config          |
| `src/providers/AuthProvider.tsx` | `useUser`, `useSmartAccountClient`, `useLogout`        |
| `src/providers/index.tsx`       | `AlchemyAccountProvider`, `AlchemyAccountsConfigWithUI`|
| `src/app/layout.tsx`            | `cookieToInitialState` (SSR hydration)                 |

**Tier 2 -- Auth Flow Pages (5 files).** Login, logout, and onboarding pages are part of the security boundary. They use Alchemy's `AuthCard` UI component and SDK hooks directly because they ARE the auth screens:

| File                                | What It Uses                           |
|-------------------------------------|----------------------------------------|
| `src/app/auth/login/page.tsx`       | `AuthCard`, `useUser`, `useSmartAccountClient` |
| `src/app/auth/godmode/login/page.tsx`| `AuthCard`, Alchemy auth components    |
| `src/app/auth/logout/page.tsx`      | `useLogout`                            |
| `src/app/logout/page.tsx`           | `useDisconnect`                        |
| `src/app/onboarding/page.tsx`       | `useUser`, `useSmartAccountClient`     |

**Tier 3 -- Alchemy-Specific Features (5 files).** These use Alchemy SDK features that have no provider-agnostic equivalent (MFA, signer management, smart account introspection). If the provider changes, these must be rewritten or removed:

| File                                                    | SDK Feature Used                          |
|---------------------------------------------------------|-------------------------------------------|
| `src/features/smart-accounts/components/AlchemySigningDevice.tsx` | `useMFA`, MFA factor management    |
| `src/features/smart-accounts/components/SignerManagement.tsx`     | `useSmartAccountClient` (signer ops)|
| `src/features/smart-accounts/components/AlchemySmartAccount.tsx`  | `useSmartAccountClient` (loading state)|
| `src/features/smart-accounts/components/SmartAccountOverview.tsx` | `useAccount`, `useUser` (account details)|
| `src/features/user-profile/components/UserProfile.tsx`            | `useUser` (Alchemy profile display)  |
| `src/features/kyc-management/components/KycForm.tsx`              | `useUser` (Alchemy email for pre-fill)|

Everything outside these three tiers -- all other feature components, all other pages, all hooks, all API routes -- is completely auth-provider-agnostic and uses only `useAuth()` and `authFetch()`.

### Why This Matters

```
Before (scattered):                     After (centralized):
                                        
  PageA.tsx                               PageA.tsx
    import { useSmartAccountClient }        import { useAuth }
    const { address } = useSAC({})          const { authFetch } = useAuth()
    if (!address) return null                // just use authFetch
    fetch(url, { headers: {                  authFetch(url, { method: "POST" })
      "x-wallet-address": address
    }})
                                        
  PageB.tsx                               PageB.tsx
    import { useSmartAccountClient }        import { useAuth }
    const { address } = useSAC({})          const { walletAddress } = useAuth()
    if (!address) return null                // address is guaranteed
    ...same boilerplate...                   // by layout isReady gate
```

If Alchemy Account Kit is replaced with, say, Privy:
- **Before**: Every page file needs updating.
- **After**: Tier 1 (4 files) must change. Tier 2 (auth pages) must be rewritten with the new provider's login UI. Tier 3 (smart account features) may need rewriting if the new provider has different wallet management APIs. All other business logic is untouched.

---

## 4. Role-Based Access Control (RBAC)

### Role Lifecycle

```
  Wallet Login (Alchemy)
       |
       v
  POST /api/auth/register
       |
       +-- Existing user? -> Return user with current role
       |
       +-- New user? -> Insert with role="pending", status="onboarding"
                |
                v
          POST /api/auth/onboarding
                |
                +-- User selects role (investor | chef)
                |
                v
          DB updated: role="investor", status="active"
          Set-Cookie: rmint-platform-role=investor.<hmac>
```

### Role Propagation Chain

The role flows through 5 stages:

| Stage          | Location                    | Mechanism                                |
|----------------|-----------------------------|------------------------------------------|
| **Storage**    | PostgreSQL `users.role`     | Source of truth                           |
| **Transport**  | `rmint-platform-role` cookie| HMAC-signed, HttpOnly, SameSite=Lax      |
| **Edge Gate**  | `middleware.ts`             | Verifies signature, enforces route matrix |
| **SSR Render** | `layout.tsx` -> `Providers` | Reads cookie, passes `userRole` prop      |
| **UI Render**  | `LayoutClient`              | Selects sidebar component based on role   |

### URL Routing Pattern: Role-Scoped Namespacing

The URL structure follows a **role-scoped namespace** pattern where the first path segment is the role:

```
/{role}/{feature}/{sub-feature}

/investor/bank-transfer
/investor/profile/details
/investor/wallet/smart-account
/admin/restaurants/portfolio
/admin/restaurants/[restaurantId]/overview
/chef/account/identity/kyc
```

**Why this pattern (and not alternatives):**

| Pattern | Example | Verdict |
|---------|---------|---------|
| Role as URL prefix (current) | `/investor/bank-transfer` | Correct. URL = authorization boundary. Middleware enforces with simple prefix matching. |
| Shared path with role from state | `/dashboard/bank-transfer` | Wrong. Cannot enforce RBAC from URL. Every page must check role. Breaks deep links. |
| Dynamic `[role]` segment | `/[role]/bank-transfer` | Wrong. Loses compile-time type safety. Every page needs runtime role validation. |
| Nested under `/dashboard/` | `/dashboard/investor/bank-transfer` | Unnecessary. Adds a path segment with no value. `/investor/` is already clear. |

This pattern is used by Vercel Dashboard (`/[team]/settings`), Stripe Dashboard (`/[account]/payments`), and Clerk Dashboard (`/[org]/members`) -- all multi-role SaaS apps built on Next.js.

**File system structure:**

```
src/app/
  (dashboard)/              <-- Route group (no URL segment, purely organizational)
    layout.tsx              <-- Pass-through layout (returns children)
    investor/
      layout.tsx            <-- Investor-specific: CopilotKit, isReady gate
      bank-transfer/page.tsx    <-- Thin wrapper -> shared BankAccountsForm
      profile/details/page.tsx  <-- Thin wrapper -> InvestorProfile (role-specific)
      wallet/smart-account/page.tsx  <-- Thin wrapper -> shared AlchemySmartAccount
    admin/
      layout.tsx            <-- Admin-specific: padding, scrolling
      restaurants/portfolio/page.tsx
    chef/
      layout.tsx            <-- Chef-specific: padding, scrolling
      bank-transfer/page.tsx    <-- Thin wrapper -> shared BankAccountsForm (same component!)
      profile/details/page.tsx  <-- Thin wrapper -> ChefProfile (role-specific)
```

**Key design principle: pages are thin wrappers.** The page files under each role directory are minimal -- they import and render a shared feature component from `src/features/`. The actual business logic lives in `src/features/`, not in the route files. This means:

- **Shared features** (bank transfer, wallet management) use the same component across roles. Only the URL prefix differs, which determines the layout and authorization.
- **Role-specific features** (investor profile vs. chef profile) use separate components, but still live in the shared `src/features/` directory.
- **Adding a page to a new role** is as simple as creating a one-line page file that imports the shared component.

**The URL prefix serves three purposes simultaneously:**

1. **Authorization boundary** -- middleware checks `/{role}/` prefix against the HMAC-signed role cookie.
2. **Layout boundary** -- Next.js App Router selects the role's `layout.tsx` (which controls CopilotKit, loading gates, padding).
3. **Sidebar selection** -- `LayoutClient` reads the `userRole` prop (from the cookie) to render the correct sidebar, which matches the URL prefix.

All three are derived from the same source (the role cookie), ensuring they are always in sync.

### The Godmode Bypass

The `godmode` role is a superuser that bypasses all route restrictions in the middleware:

```typescript
for (const [roleType, paths] of Object.entries(protectedPaths)) {
  if (paths.some((path) => pathname.startsWith(path))) {
    if (role === "godmode") break; // skip role check entirely
    if (role !== roleType) {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
    break;
  }
}
```

Godmode is intended for internal development and testing only. In production, this should be restricted to specific IP ranges or removed entirely.

### Adding a New Role

To add a new role (e.g., `auditor`):

1. **Database**: Add the role value to the `users.role` column's allowed values.
2. **Middleware**: Add an entry to `protectedPaths`:
   ```typescript
   const protectedPaths = {
     // ...existing roles...
     auditor: ["/auditor"],
   };
   ```
3. **Middleware matcher**: Add `"/auditor/:path*"` to the config matcher array.
4. **Layout**: Create `src/app/(dashboard)/auditor/layout.tsx` with the `isReady` gate pattern.
5. **Sidebar**: Create an `AuditorSidebar` component and add it to `LayoutClient`'s sidebar maps.
6. **Onboarding**: Add `"auditor"` to the role selection in the onboarding flow.

---

## 5. Cookie Security Model

### Cookies in Use

| Cookie Name              | Set By            | HttpOnly | Purpose                                   |
|--------------------------|-------------------|----------|-------------------------------------------|
| `alchemy-account-state`  | Alchemy SDK       | No       | Client-side session state (wallet, signer) |
| `rmint-platform-role`    | API auth routes   | Yes      | HMAC-signed user role                      |

### HMAC-SHA256 Signing

Role cookies are signed using HMAC-SHA256 to prevent client-side tampering. The format is:

```
<role>.<base64url-hmac-signature>
```

Example: `investor.a1B2c3D4e5F6...`

**Two implementations exist for the same algorithm:**

| Runtime             | File               | API                                  |
|---------------------|--------------------|--------------------------------------|
| Edge Runtime        | `middleware.ts`    | Web Crypto API (`crypto.subtle`)     |
| Node.js (API)       | `lib/cookies.ts`  | Node `crypto` module (`createHmac`)  |

Both produce identical signatures from the same `COOKIE_SECRET` environment variable.

### Cookie Lifecycle

```
  Login/Register
       |
       v
  POST /api/auth/register  -> Set-Cookie: rmint-platform-role=<signed>
       |
       v
  GET /api/auth/me          -> Set-Cookie: rmint-platform-role=<signed> (refresh)
       |
       v
  POST /api/auth/logout     -> Set-Cookie: rmint-platform-role=; Max-Age=0
```

Cookies are also cleared when `/api/auth/me` returns 401 or 404, preventing stale role cookies from causing redirect loops.

### Security Properties

- **Integrity**: HMAC prevents role escalation (e.g., changing "investor" to "admin" in DevTools).
- **HttpOnly**: The `rmint-platform-role` cookie cannot be read by client-side JavaScript.
- **SameSite=Lax**: Protects against CSRF for state-changing requests.
- **Not encrypted**: The role value is readable in the cookie (it is just signed). Do not store secrets in cookies. The role is not sensitive -- it only gates UI routing, not API authorization.
- **API authorization is independent**: The API gateway (`authPlugin`) resolves identity from the wallet address, not from the role cookie. Even if a role cookie is somehow forged, the API will only return data for the authenticated wallet.

---

## 6. Adding a New Page -- Developer Checklist

When building a new page under any role's dashboard, follow this checklist:

### Step 1: Create the Page File

Create the page in the appropriate role directory:

```
src/app/(dashboard)/investor/my-new-feature/page.tsx
```

### Step 2: Use `useAuth()` for All Auth State

```typescript
"use client";

import { useAuth } from "@/hooks/useAuth";

export default function MyNewFeaturePage() {
  const { user, walletAddress, authFetch } = useAuth();

  // walletAddress is guaranteed to be defined here
  // because InvestorLayout's isReady gate has already passed
  // ...
}
```

### Step 3: Use `authFetch()` for All API Calls

```typescript
const fetchData = useCallback(async () => {
  const res = await authFetch("/api/my-feature/data");
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}, [authFetch]);
```

### Step 4: Register Copilot Context (if applicable)

```typescript
import { useScreenCopilot } from "@/hooks/useScreenCopilot";

export default function MyNewFeaturePage() {
  const { user, authFetch } = useAuth();
  const [data, setData] = useState(null);

  useScreenCopilot({
    screenId: "my-new-feature",
    screenTitle: "My New Feature",
    screenDescription: "Shows the user's feature data and allows actions.",
    data: { featureItems: data?.items ?? [] },
  });

  // ...
}
```

### Step 5: Add the Copilot Action (if the AI should interact)

Register `useCopilotAction` in the page or in the role's layout if the action is global:

```typescript
import { useCopilotAction } from "@copilotkit/react-core";

useCopilotAction({
  name: "performFeatureAction",
  description: "Perform an action on the user's feature data.",
  parameters: [
    { name: "itemId", type: "string", description: "The ID of the item" },
  ],
  handler: async ({ itemId }) => {
    await authFetch(`/api/my-feature/${itemId}/action`, { method: "POST" });
  },
});
```

### What NOT to Do

| Anti-Pattern                                             | Correct Pattern                    |
|----------------------------------------------------------|------------------------------------|
| `import { useSmartAccountClient } from "@account-kit/react"` | `import { useAuth } from "@/hooks/useAuth"` |
| `const { address } = useSmartAccountClient({})`         | `const { walletAddress } = useAuth()`        |
| `if (!address) return null`                              | Rely on layout's `isReady` gate              |
| `headers: { "x-wallet-address": address }`              | `authFetch(url, options)`                    |
| `fetch("/api/auth/me")`                                 | `authFetch("/api/auth/me")`                  |

---

## 7. Swapping Auth Provider -- Migration Guide

If the project migrates from Alchemy Account Kit to another provider (e.g., Privy, Dynamic, Magic, WalletConnect, or a traditional OAuth flow), follow this guide.

### Files to Change

**Tier 1 -- Core Identity (always required):**

| File                          | What Changes                                              |
|-------------------------------|-----------------------------------------------------------|
| `src/config.ts`               | Replace Alchemy SDK config with new provider's config     |
| `src/providers/AuthProvider.tsx` | Replace Alchemy hooks with new provider's hooks. Keep `AuthContextValue` interface identical. |
| `src/providers/index.tsx`     | Replace `AlchemyAccountProvider` with new provider's wrapper |
| `src/app/layout.tsx`          | Replace `cookieToInitialState` with new provider's SSR hydration (or remove if not needed) |

**Infrastructure (always required):**

| File                          | What Changes                                              |
|-------------------------------|-----------------------------------------------------------|
| `src/middleware.ts`           | Replace `alchemy-account-state` cookie check with new provider's session check |
| `src/server/plugins/auth.plugin.ts` | Update fallback cookie parsing if the new provider uses a different cookie format |

**Tier 2 -- Auth Flow Pages (rewrite UI):**

| File                                    | What Changes                                    |
|-----------------------------------------|-------------------------------------------------|
| `src/app/auth/login/page.tsx`           | Replace `AuthCard` with new provider's login UI |
| `src/app/auth/godmode/login/page.tsx`   | Replace Alchemy login components                |
| `src/app/auth/logout/page.tsx`          | Replace `useLogout` with new provider's hook    |
| `src/app/onboarding/page.tsx`           | Replace Alchemy hooks with new provider's hooks |

**Tier 3 -- Alchemy-Specific Features (rewrite or remove):**

| File                                                    | Decision                                |
|---------------------------------------------------------|-----------------------------------------|
| `src/features/smart-accounts/components/Alchemy*.tsx`   | Rewrite if new provider has equivalent  |
| `src/features/smart-accounts/components/SignerManagement.tsx` | Rewrite or remove                  |
| `src/features/smart-accounts/components/SmartAccountOverview.tsx` | Rewrite or remove             |

### Files That Do NOT Change

- All feature components in `src/features/**` except Tier 3 files listed above
- All page components in `src/app/(dashboard)/**/page.tsx`
- `src/hooks/useAuth.ts` (it only reads from `AuthContext`)
- `src/hooks/useScreenCopilot.ts`
- All API route handlers (they use `authPlugin`, which resolves identity from headers)
- `src/lib/cookies.ts` (role signing is provider-independent)
- All UI components in `src/components/**`

### The Stable Contract

The `AuthContextValue` interface must be preserved across provider swaps:

```typescript
export interface AuthContextValue {
  user: AuthUser | null;
  walletAddress: string | undefined; // or a generic "userId" if moving away from wallets
  isAuthenticated: boolean;
  isReady: boolean;
  isLoading: boolean;
  isNewUser: boolean;
  error: string | null;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
  authFetch: (url: string, options?: RequestInit) => Promise<Response>;
}
```

If the new provider does not use wallet addresses (e.g., a traditional email/password flow), the `authFetch` utility can inject a different identifier (e.g., a JWT in the `Authorization` header). The business logic does not care -- it calls `authFetch` and the security boundary handles the rest.

### Migration Checklist

1. Install the new provider's SDK packages.
2. Update `config.ts` with the new provider's initialization.
3. Rewrite `AuthProvider.tsx`:
   - Replace Alchemy hooks with the new provider's hooks.
   - Map the new provider's session state to `AuthContextValue`.
   - Update `authFetch` to inject the new identity mechanism (header, cookie, token).
4. Update `providers/index.tsx` to wrap children with the new provider's context.
5. Update `layout.tsx` SSR hydration if the new provider requires it.
6. Update `middleware.ts` cookie checks.
7. Update `auth.plugin.ts` identity extraction.
8. Run `npx tsc --noEmit` to verify no type errors.
9. Test the full login flow: Login -> Onboarding -> Dashboard -> API calls -> Logout.
10. Verify no file outside the security boundary was touched.

---

## 8. Security Invariants

These rules must be followed by all developers on every change.

### DO

- **Use `useAuth()`** for all authentication state in client components.
- **Use `authFetch()`** for every API call that requires authentication.
- **Add the `isReady` gate** in every new role layout.
- **Sign role cookies** using HMAC before setting them.
- **Return proper HTTP status codes** from auth endpoints (401 for unauthenticated, 403 for forbidden, 404 for unregistered).
- **Clear stale cookies** on auth failures to prevent redirect loops.
- **Keep `AuthContextValue` stable** across provider changes.
- **Store `COOKIE_SECRET`** in environment variables, never in code.

### DON'T

- **Don't import `@account-kit/*`** outside the files listed in the 3-tier firewall (see Section 3). New feature components must use `useAuth()` exclusively.
- **Don't check `address` existence** in feature components. The layout gate handles this.
- **Don't construct `x-wallet-address` headers** manually. Use `authFetch`.
- **Don't store sensitive data in cookies.** The role cookie is signed but not encrypted; it is readable (just tamper-proof).
- **Don't bypass the auth plugin** in API routes. Always use `authPlugin` for protected endpoints.
- **Don't add `console.log` for auth state** in production code. Auth debugging was a prior issue and all debug logs have been removed.
- **Don't duplicate provider wrappers** in sub-layouts. The root layout's `<Providers>` is the single source.

### Provider Firewall Verification

To verify the firewall is intact, run:

```bash
rg "from ['\"]@account-kit" src/ --files-with-matches
```

Expected output falls into the three tiers described in Section 3:

```
# Tier 1 -- Core Identity (must change on provider swap)
src/config.ts
src/providers/AuthProvider.tsx
src/providers/index.tsx
src/app/layout.tsx

# Tier 2 -- Auth Flow Pages (rewrite with new provider's UI)
src/app/auth/login/page.tsx
src/app/auth/godmode/login/page.tsx
src/app/auth/logout/page.tsx
src/app/logout/page.tsx
src/app/onboarding/page.tsx

# Tier 3 -- Alchemy-Specific Features (rewrite if feature exists in new provider)
src/features/smart-accounts/components/AlchemySigningDevice.tsx
src/features/smart-accounts/components/SignerManagement.tsx
src/features/smart-accounts/components/AlchemySmartAccount.tsx
src/features/smart-accounts/components/SmartAccountOverview.tsx
src/features/user-profile/components/UserProfile.tsx
src/features/kyc-management/components/KycForm.tsx
```

If a file appears that is not in any of these three tiers, it is a firewall violation that must be refactored to use `useAuth()` instead.

---

## Appendix: Provider Composition Tree

The complete provider nesting order, from outermost to innermost:

```
<html>
  <body>
    <Suspense>
      <ThemeProvider>
        <QueryClientProvider>
          <AlchemyAccountProvider initialState={cookieToInitialState(...)}>
            <AuthProvider>               <-- Security Boundary
              <LayoutClient userRole={role}>  <-- Sidebar selection + Breadcrumb
                <RoleLayout>             <-- Route-segment layout (investor|admin|chef|...)
                  <Page />               <-- Business Logic
                </RoleLayout>
              </LayoutClient>
            </AuthProvider>
          </AlchemyAccountProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </Suspense>
  </body>
</html>
```

### How the Role Flows Through This Tree

The role determines two things, and they are resolved independently:

1. **Sidebar** -- `LayoutClient` receives `userRole` as a prop (extracted from the HMAC-signed cookie during SSR in `layout.tsx`). It uses this to select the correct sidebar component (`InvestorSidebar`, `ChefSidebar`, `AdminSidebar`, etc.) and the matching rail. The sidebar is the visual indicator of role. If `userRole` is undefined or doesn't match the current path, `LayoutClient` falls back based on pathname (e.g., `/investor/*` shows `InvestorSidebar`).

2. **Role Layout** -- The `<RoleLayout>` is not a single component; it is whichever Next.js route segment layout matches the URL:
   - `/investor/*` renders `src/app/(dashboard)/investor/layout.tsx`
   - `/admin/*` renders `src/app/(dashboard)/admin/layout.tsx`
   - `/chef/*` renders `src/app/(dashboard)/chef/layout.tsx`
   
   These are independent files. Each role layout can add its own features (e.g., `InvestorLayout` adds the CopilotKit panel and `isReady` gate; `AdminLayout` and `ChefLayout` currently just add padding and scrolling).

Adding a new role does **not** require changing any provider or the `LayoutClient` logic beyond adding a new sidebar component to its maps (see Section 4, "Adding a New Role"). Everything else follows from the route and the cookie.

### Nesting Rules

The `AuthProvider` must be:
- **Inside** `AlchemyAccountProvider` (so it can call Alchemy hooks).
- **Outside** `LayoutClient` (so every layout and page has access to `useAuth()`).

`LayoutClient` must be:
- **Inside** `AuthProvider` (so it could use `useAuth()` if needed in the future).
- **Outside** all role layouts (so the sidebar frame wraps all role content).

This nesting order is critical. Changing it will break the auth flow.
