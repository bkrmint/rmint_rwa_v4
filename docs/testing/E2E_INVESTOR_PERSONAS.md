# E2E Investor Persona Test Matrix

> Single source of truth for parameterized investor journey E2E tests.
> See also: [`CONTRACT_TEST_SPEC.md`](./CONTRACT_TEST_SPEC.md) for smart contract test coverage.

## Quick Reference

| Command | Description |
|---------|-------------|
| `bun run test:journeys` | Run all investor journey tests |
| `bun run test:journeys:list` | List all discovered tests |
| `bun run test:journeys:report` | Run with HTML report |
| `bun --bun playwright test --project=journeys -g "us-ca-stripe"` | Run single persona |

---

## Persona Matrix

7 core investor personas covering 5 countries, 3 KYC outcomes, 2 bank methods, 2 wallet types.

| # | ID | Name | Country | Code | Bank | Wallet | Auth | Purchase | KYC | Edge Case |
|---|-----|------|---------|------|------|--------|------|----------|-----|-----------|
| 1 | `us-ca-stripe` | Alice Johnson | US (CA) | 840 | Chase (Stripe) | Smart Account | Passkey | $5,000 | Approved | Happy path |
| 2 | `us-ny-manual` | Bob Martinez | US (NY) | 840 | BofA (Manual) | Smart Account | Email+Passkey | $100 | Approved | Min purchase |
| 3 | `uk-london-eoa` | Charlotte Evans | UK | 826 | Barclays (Stripe) | MetaMask (EOA) | Passkey | $50,000 | Approved | Non-US, external wallet |
| 4 | `india-blocked` | Raj Patel | India | 356 | HDFC (Manual) | Smart Account | Passkey | -- | Blacklisted | Jurisdiction blocked |
| 5 | `canada-toronto` | Marie Tremblay | Canada (ON) | 124 | TD Bank (Stripe) | Smart Account | Passkey | $25,000 | Approved | Non-US jurisdiction |
| 6 | `us-tx-rejected` | David Kim | US (TX) | 840 | Wells Fargo (Stripe) | Smart Account | Passkey | -- | Rejected | KYC rejection + resubmit |
| 7 | `us-fl-refund` | Sarah Thompson | US (FL) | 840 | Citibank (Manual) | Smart Account | Email+Passkey | $10,000 | Approved | Refund (softcap miss) |

---

## Synthetic Identity Details

### Persona 1: `us-ca-stripe` — Alice Johnson

- **Wallet**: `0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65` (Anvil #4)
- **Email**: alice.johnson@test.rmint.io
- **Phone**: +1-415-555-0101
- **SSN**: 123-45-6789
- **DOB**: 1990-03-15
- **Address**: 100 Market Street, San Francisco, CA 94102, United States
- **Bank**: Chase, last four: 4242, Stripe instant, verified
- **On-chain**: Registered (country 840), 10,000 USDC minted, Reg D lockup

### Persona 2: `us-ny-manual` — Bob Martinez

- **Wallet**: `0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc` (Anvil #5)
- **Email**: bob.martinez@test.rmint.io
- **Phone**: +1-212-555-0202
- **SSN**: 234-56-7890
- **DOB**: 1985-07-22
- **Address**: 350 Fifth Avenue, New York, NY 10001, United States
- **Bank**: Bank of America, last four: 1234, manual entry, verified
- **On-chain**: Registered (country 840), 1,000 USDC minted, Reg D lockup

### Persona 3: `uk-london-eoa` — Charlotte Evans

- **Wallet**: `0x14dC79964da2C08b23698B3D3cc7Ca32193d9955` (Anvil #6)
- **Email**: charlotte.evans@test.rmint.io
- **Phone**: +44-20-7946-0303
- **SSN**: N/A (UK citizen)
- **DOB**: 1988-11-08
- **Address**: 1 Poultry, London, EC2R 8AH, United Kingdom
- **Bank**: Barclays, last four: 5678, Stripe instant, verified
- **On-chain**: Registered (country 826), 60,000 USDC minted, no Reg D lockup

### Persona 4: `india-blocked` — Raj Patel

- **Wallet**: `0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8d` (Anvil #7)
- **Email**: raj.patel@test.rmint.io
- **Phone**: +91-22-2555-0404
- **SSN**: N/A (Indian citizen)
- **DOB**: 1992-01-20
- **Address**: Nariman Point, Mumbai, 400001, India
- **Bank**: HDFC Bank, last four: 9876, manual entry, verified
- **On-chain**: Registered (country 356), 10,000 USDC minted, India (356) BLACKLISTED

### Persona 5: `canada-toronto` — Marie Tremblay

- **Wallet**: `0xa0Ee7A142d267C1f36714E4a8F75612F20a79720` (Anvil #8)
- **Email**: marie.tremblay@test.rmint.io
- **Phone**: +1-416-555-0505
- **SSN**: N/A (Canadian citizen)
- **DOB**: 1995-06-12
- **Address**: 100 King Street West, Toronto, ON M5H 2N2, Canada
- **Bank**: TD Bank, last four: 3456, Stripe instant, verified
- **On-chain**: Registered (country 124), 30,000 USDC minted, no Reg D lockup

### Persona 6: `us-tx-rejected` — David Kim

- **Wallet**: `0xBcd4042DE499D14e55001CcbB24a551F3b954096` (Anvil #9)
- **Email**: david.kim@test.rmint.io
- **Phone**: +1-214-555-0606
- **SSN**: 345-67-8901
- **DOB**: 1991-09-30
- **Address**: 1401 Elm Street, Dallas, TX 75201, United States
- **Bank**: Wells Fargo, last four: 7890, Stripe instant, **pending** (KYC not approved)
- **On-chain**: NOT registered (KYC rejected), 5,000 USDC minted, no lockup
- **KYC Rejection**: "Document expired — please resubmit with valid ID"

### Persona 7: `us-fl-refund` — Sarah Thompson

- **Wallet**: `0x71bE63f3384f5fb98995898A86B02Fb2426c5788` (Anvil #10)
- **Email**: sarah.thompson@test.rmint.io
- **Phone**: +1-305-555-0707
- **SSN**: 456-78-9012
- **DOB**: 1987-04-18
- **Address**: 200 South Biscayne Boulevard, Miami, FL 33131, United States
- **Bank**: Citibank, last four: 2468, manual entry, verified
- **On-chain**: Registered (country 840), 15,000 USDC minted, Reg D lockup
- **Edge case**: Purchases $10,000 USDC of tokens, sale fails to meet softcap, claims refund

---

## Coverage Map

### Countries

| Country | ISO Code | Numeric | Personas | Compliance |
|---------|----------|---------|----------|------------|
| United States | US | 840 | 4 (CA, NY, TX, FL) | Reg D lockup |
| United Kingdom | GB | 826 | 1 (London) | No lockup |
| India | IN | 356 | 1 (Mumbai) | **Blacklisted** |
| Canada | CA | 124 | 1 (Toronto) | No lockup |

**Gaps**: EU countries (Germany, France), Asia Pacific (Japan, Singapore), Latin America.

### KYC Outcomes

| Outcome | Personas | Coverage |
|---------|----------|----------|
| Approved | 5 (`us-ca-stripe`, `us-ny-manual`, `uk-london-eoa`, `canada-toronto`, `us-fl-refund`) | Primary path |
| Rejected | 1 (`us-tx-rejected`) | Error/resubmission path |
| Blacklisted | 1 (`india-blocked`) | Compliance enforcement |

### Bank Methods

| Method | Personas | Coverage |
|--------|----------|----------|
| Stripe instant | 4 (`us-ca-stripe`, `uk-london-eoa`, `canada-toronto`, `us-tx-rejected`) | Primary path |
| Manual entry | 3 (`us-ny-manual`, `india-blocked`, `us-fl-refund`) | Alternative path |

### Wallet Types

| Type | Personas | Coverage |
|------|----------|----------|
| Smart Account (ERC-4337) | 6 | Primary path |
| External EOA (MetaMask) | 1 (`uk-london-eoa`) | Alternative path |

### Purchase Paths

| Path | Personas | Amount |
|------|----------|--------|
| Happy path (mid) | `us-ca-stripe` | $5,000 |
| Min purchase | `us-ny-manual` | $100 |
| Large purchase | `uk-london-eoa` | $50,000 |
| International | `canada-toronto` | $25,000 |
| Refund (softcap miss) | `us-fl-refund` | $10,000 |
| No purchase (rejected) | `us-tx-rejected` | -- |
| No purchase (blacklisted) | `india-blocked` | -- |

---

## Journey Steps

Each persona runs through up to 6 sequential steps:

| Step | Route | What It Tests |
|------|-------|---------------|
| 1. Login | `/investor/profile/details` | Auth cookie injection, dashboard loads, persona name visible |
| 2. KYC | `/investor/profile/kyc` | KYC status display (approved/rejected/pending per persona) |
| 3. Bank | `/investor/bank-transfer` | Bank account visible, correct bank name + last four + status |
| 4. Wallet | `/investor/wallet/smart-account` or `/wallet/personal` | Wallet page loads per persona.wallet.type |
| 5. Purchase | `/investor/browse` | Browse offerings page accessible (skipped for rejected/blacklisted) |
| 6. Portfolio | `/investor/myportfolio` | Portfolio page loads (skipped for no-purchase, empty for refund) |

---

## Data Seeding

Three layers must be seeded before running journey tests:

### Layer 1: PostgreSQL

```bash
bun run db:seed:investors              # seed all 7 personas
bun tests/data/seed-investors.ts --clean  # clean and re-seed
```

Seeds: `users`, `kyc_submissions`, `bank_accounts` tables.

### Layer 2: Anvil On-Chain

```bash
# Start Anvil + deploy contracts first
cd contracts
anvil --chain-id 31337 --block-time 2 &
forge script script/DeployLocalFull.s.sol:DeployLocalFull --rpc-url http://127.0.0.1:8545 --broadcast -vvvv

# Then seed personas
bash script/seed-investor-personas.sh
```

Seeds: `IdentityRegistry` (6 identities), `MockUSDC` (7 balances), `ComplianceModule` (India blacklisted, US lockups).

### Layer 3: Auth Cookies

Handled automatically by Playwright fixtures. Each persona's wallet address is injected via `createInvestorTest(persona)` in `tests/fixtures.ts`.

---

## How to Add a New Persona

1. **Add to persona array**: Edit `tests/data/investor-personas.ts`, add a new object to `INVESTOR_PERSONAS`:

```typescript
{
  id: "de-berlin-stripe",
  name: "Germany Berlin Stripe",
  walletAddress: "<next Anvil account address>",
  privateKey: "<corresponding private key>",
  identity: { firstName: "Hans", lastName: "Mueller", ... },
  country: { name: "Germany", code: "DE", numericCode: 276, city: "Berlin", ... },
  kyc: { docType: "driversLicense", expectedOutcome: "approved" },
  bank: { method: "stripe", name: "Deutsche Bank", lastFour: "1111", expectedStatus: "verified" },
  wallet: { type: "smart-account", auth: "passkey" },
  purchase: { amountUSDC: 15_000, stablecoin: "USDC" },
  onChain: { registerIdentity: true, mintUSDC: 20_000, setLockup: false },
}
```

2. **Add on-chain seeding**: Edit `contracts/script/seed-investor-personas.sh`, add `register_identity`, `mint_usdc`, and optionally `set_lockup` calls.

3. **Re-seed**: Run `bun run db:seed:investors --clean` and `bash contracts/script/seed-investor-personas.sh`.

4. **Update this doc**: Add a row to the Persona Matrix and a new Synthetic Identity Details section.

5. **Run**: `bun run test:journeys` -- the new persona is automatically picked up by the for-loop.

---

## Architecture

```
tests/
├── data/
│   ├── investor-personas.ts    ← Persona definitions (single source of truth)
│   └── seed-investors.ts       ← PostgreSQL seeder
├── journeys/
│   └── investor-journey.spec.ts ← Parameterized journey tests
├── fixtures.ts                  ← createInvestorTest(persona) factory
└── playwright.config.ts         ← "journeys" project added

contracts/script/
└── seed-investor-personas.sh    ← Anvil on-chain seeder

docs/
└── E2E_INVESTOR_PERSONAS.md     ← This document
```
