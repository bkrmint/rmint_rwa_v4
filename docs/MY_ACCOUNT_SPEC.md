# My Account -- Shared Flow Specification

This document defines the "My Account" section that is **common to all roles** (investor, chef, admin, compliance, etc.) in the RMINT platform. Every authenticated user, regardless of role, has the same account management pages.

---

## Sidebar Navigation Structure

```
MY ACCOUNT
  My Profile & KYC          (expandable)
    Profile Details          -> /{role}/profile/details
    KYC Verification         -> /{role}/profile/kyc
    Bank Transfer            -> /{role}/bank-transfer

  My On-Chain Wallet         (expandable)
    Smart Account            -> /{role}/wallet/smart-account
    Signing Device           -> /{role}/wallet/signers
    Personal Wallet          -> /{role}/wallet/personal
```

Where `{role}` is `investor`, `chef`, or `admin`.

---

## Page 1: Profile Details

**Route:** `/{role}/profile/details`
**Component:** `UserProfile` (shared)
**Files:**
- `src/features/user-profile/components/UserProfile.tsx` -- shared component
- `src/features/user-profile/components/InvestorProfile.tsx` -- thin wrapper
- `src/features/user-profile/components/ChefProfile.tsx` -- thin wrapper

### Data Sources

| Data          | Source                                           |
|---------------|--------------------------------------------------|
| Email         | Alchemy `useUser()` hook                         |
| Wallet addr   | Alchemy `useSmartAccountClient()` hook           |
| Name, phone   | `GET /api/auth/me` (DB via `x-wallet-address`)   |
| Preferences   | `GET /api/auth/me` (DB)                          |
| Role, joined  | `GET /api/auth/me` (DB)                          |
| Login method  | Alchemy `useUser()` hook (email, Google, passkey) |

### Update Endpoint

`PUT /api/users/me/profile` -- updates firstName, lastName, phone, notification preferences.

### Cards

1. **Personal Details** -- Name, email (read-only from Alchemy), phone, role, join date
2. **Communication Preferences** -- Email notification toggles (investments, dividends, newsletter)
3. **Primary Login Method** -- Shows auth method from Alchemy, links to Signing Device page

### Status: Working (real data)

---

## Page 2: KYC Verification

**Route:** `/{role}/profile/kyc`
**Component:** `KycForm` (shared)
**Files:**
- `src/features/kyc-management/components/KycForm.tsx`
- `src/features/kyc-management/services/kyc.ts`
- `src/features/kyc-management/types/schema.ts`
- `src/features/kyc-management/hooks/useWebcam.ts`

### Data Sources

| Data               | Source                                         |
|--------------------|------------------------------------------------|
| Wallet address     | Alchemy `useSmartAccountClient()` hook         |
| Email              | Alchemy `useUser()` hook                       |
| KYC status         | `GET /api/kyc/status`                          |
| Submit KYC         | `POST /api/kyc/submit` (FormData with files)   |

### Database Tables

- `kyc_submissions` -- status, submittedData (JSONB), onChainRegistered, countryCode
- `kyc_documents` -- documentType, fileStoragePath, status

### Flow

1. On mount: fetch KYC status
2. If no submission or resubmission required: show the form
3. If pending/approved/rejected: show status banner with details
4. Form sections: personal info, address, identity verification (selfie + documents)
5. On submit: uploads files to local `uploads/` directory, creates DB records

### Status: Working (real data)

---

## Page 3: Bank Transfer

**Route:** `/{role}/bank-transfer`
**Component:** `BankAccountsForm` (shared)
**Files:**
- `src/features/bank-transfer/components/BankAccountsForm.tsx`
- `src/features/bank-transfer/components/StripeForm.tsx`

### Data Sources

Currently mock data. Will integrate with Stripe/Plaid in a future phase.

### Cards

1. **Linked Bank Accounts** -- table with bank name, nickname, last 4, status, actions
2. **Link New Account** -- button to link via Stripe/Plaid
3. **Recent USD Deposit Activity** -- table with date, amount, status, destination

### Status: Mock data (placeholder for Stripe integration)

---

## Page 4: Smart Account

**Route:** `/{role}/wallet/smart-account`
**Component:** `AlchemySmartAccount` (shared)
**Files:**
- `src/features/smart-accounts/components/AlchemySmartAccount.tsx`

### Data Sources

| Data           | Source                                     |
|----------------|-------------------------------------------|
| Account addr   | Alchemy `useSmartAccountClient()` hook     |
| Account status | Derived from whether address exists        |
| Network        | Hardcoded "Sepolia (Testnet)" from config  |
| Email          | Alchemy `useUser()` hook                   |
| Balances       | Placeholder ("No tokens yet")              |

### Cards

1. **Smart Account Details** -- type (ERC-4337), address, status, network
2. **Key Features** -- network agnostic, seamless logins, gas sponsorship, security
3. **Current Balances** -- token balances (placeholder until contracts deployed)

### Status: Working (real data from Alchemy)

---

## Page 5: Signing Device (Signers & MFA)

**Route:** `/{role}/wallet/signers`
**Components:** `AlchemySigningDevice` + `SignerManagement` (shared)
**Files:**
- `src/features/smart-accounts/components/AlchemySigningDevice.tsx`
- `src/features/smart-accounts/components/SignerManagement.tsx`

This is the central security management page. It encompasses passkeys, email auth, MFA (authenticator apps), account recovery, and session/dApp management.

### Data Sources

| Data               | Source                                  |
|--------------------|-----------------------------------------|
| Email              | Alchemy `useUser()` hook                |
| Wallet address     | Alchemy `useSmartAccountClient()` hook  |
| MFA factors        | Alchemy `useMFA()` hook                 |
| Passkeys/devices   | Alchemy session (current device shown)  |

### Cards (AlchemySigningDevice)

1. **Primary Signing Methods** -- Passkeys section with registered devices, "Add new device/passkey" button
2. **Email Link/OTP** -- Shows email from Alchemy with Active badge
3. **Multi-Factor Authentication (MFA)** -- Real integration via `useMFA()`:
   - On mount: calls `getMFAFactors` to list configured authenticator apps
   - If no factors: shows warning + "Setup authenticator app MFA" button
   - If factors exist: shows configured apps with "Remove" button
   - Setup flow: generates real QR code via `addMFA`, verifies with `verifyMFA`
4. **Account Recovery Options** -- Recovery method configuration

### Cards (SignerManagement)

1. **Primary Signing Methods** -- Auth method and current device
2. **Account Recovery Options** -- Configure recovery methods button
3. **Session & dApp Connections** -- Active dApp sessions (Future V2)

### MFA Integration Details

The MFA card in `AlchemySigningDevice` uses the Alchemy Account Kit `useMFA()` hook which provides:
- `getMFAFactors` -- list all configured TOTP factors
- `addMFA` -- initiate authenticator setup (returns QR code URL)
- `verifyMFA` -- confirm setup with 6-digit code
- `removeMFA` -- remove a configured factor
- `isReady` -- whether MFA operations are available

When `isReady` is false (e.g., user logged in via dev test accounts), the MFA card shows a notice that MFA management requires Alchemy authentication.

### Status: Working (real data after `useMFA` integration)

---

## Page 6: Personal Wallet (External Wallets)

**Route:** `/{role}/wallet/personal`
**Component:** `LinkExternalWallet` (shared)
**Files:**
- `src/features/smart-accounts/components/LinkExternalWallet.tsx`

### Data Sources

Placeholder. Will integrate MetaMask/WalletConnect in a future phase.

### Cards

1. **Linked External Wallets** -- table (empty), "Link new external wallet" button
2. **How Wallet Linking Works** -- info about verification process and use cases

### Status: Placeholder ("coming soon")

---

## Route Map

| Role     | Profile Details              | KYC                     | Bank Transfer            | Smart Account                    | Signing Device               | Personal Wallet              |
|----------|------------------------------|-------------------------|--------------------------|----------------------------------|------------------------------|------------------------------|
| Investor | /investor/profile/details    | /investor/profile/kyc   | /investor/bank-transfer  | /investor/wallet/smart-account   | /investor/wallet/signers     | /investor/wallet/personal    |
| Chef     | /chef/profile/details        | /chef/profile/kyc       | /chef/bank-transfer      | /chef/wallet/smart-account       | /chef/wallet/signers         | /chef/wallet/personal        |
| Admin    | /admin/profile/details       | /admin/profile/kyc      | /admin/bank-transfer     | /admin/wallet/smart-account      | /admin/wallet/signers        | /admin/wallet/personal       |

All roles render the **same shared components**. The page files are thin wrappers that import the shared component.

---

## Component Dependency Map

```
Page: Profile Details
  -> UserProfile.tsx
     -> useUser() [Alchemy]
     -> useSmartAccountClient() [Alchemy]
     -> GET /api/auth/me
     -> PUT /api/users/me/profile

Page: KYC Verification
  -> KycForm.tsx
     -> useUser() [Alchemy]
     -> useSmartAccountClient() [Alchemy]
     -> GET /api/kyc/status
     -> POST /api/kyc/submit
     -> useWebcam.ts (camera access)

Page: Smart Account
  -> AlchemySmartAccount.tsx
     -> useUser() [Alchemy]
     -> useSmartAccountClient() [Alchemy]

Page: Signing Device
  -> AlchemySigningDevice.tsx
     -> useUser() [Alchemy]
     -> useSmartAccountClient() [Alchemy]
     -> useMFA() [Alchemy] -- for TOTP setup/remove/list
  -> SignerManagement.tsx
     -> useUser() [Alchemy]
     -> useSmartAccountClient() [Alchemy]

Page: Personal Wallet
  -> LinkExternalWallet.tsx (placeholder)

Page: Bank Transfer
  -> BankAccountsForm.tsx (mock data)
```
