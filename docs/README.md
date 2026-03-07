# RMINT Documentation

Documentation is organized by domain for clarity and maintainability.

## Structure

```
docs/
├── crypto/           # Crypto, blockchain, RMUSD, payments
├── testing/          # Test architecture, E2E, contract specs
├── README.md         # This file
│
├── RMINT_WHITE_PAPER_V5.md
├── RMINT_WHITE_PAPER_V6.md
├── LAUNCH_PLAN.md
├── SPEC_CHANGES.md
├── aistudio.md
│
├── AI_AGENT_ARCHITECTURE.md
├── ELYSIA_BUN_ARCHITECTURE.md
├── SECURITY_ARCHITECTURE.md
├── MY_ACCOUNT_SPEC.md
│
├── AUTH_FEATURES_PUBLIC_WIREFRAMES.md
├── CHEF_WIREFRAMES.md
├── ADMIN_WIREFRAMES.md
├── INVESTOR_WIREFRAMES.md
├── UI_SCREEN_MAP.md
└── ...
```

## Subfolders

### [crypto/](crypto/)

Crypto, blockchain, stablecoin, and payment research. Kept separate from web app docs.

| Document | Purpose |
|----------|---------|
| [BLOCKCHAIN_DEVELOPMENT.md](crypto/BLOCKCHAIN_DEVELOPMENT.md) | Smart contracts, chain stack |
| [CRYPTO_NATIVE_PAYMENTS_RMINT_RESEARCH.md](crypto/CRYPTO_NATIVE_PAYMENTS_RMINT_RESEARCH.md) | Payment ecosystem, Protocol-as-POS |
| [APP_STORE_CRYPTO_PAYMENT_HURDLES_RESEARCH.md](crypto/APP_STORE_CRYPTO_PAYMENT_HURDLES_RESEARCH.md) | App Store/Play Store crypto workarounds, web-only wallet |
| [GENIUS_ACT_RMINT_STABLECOIN_RESEARCH.md](crypto/GENIUS_ACT_RMINT_STABLECOIN_RESEARCH.md) | GENIUS Act compliance |
| [RMUSD_ECOSYSTEM_DEFI_TRADFI_RESEARCH.md](crypto/RMUSD_ECOSYSTEM_DEFI_TRADFI_RESEARCH.md) | RMUSD DeFi/TradFi integration |
| [RMUSD_EXPANSION_LEVERAGE_MECHANISM.md](crypto/RMUSD_EXPANSION_LEVERAGE_MECHANISM.md) | RMUSD expansion fund design |
| [SIGNER_COMPARISON_ALCHEMY_VS_RMINT.md](crypto/SIGNER_COMPARISON_ALCHEMY_VS_RMINT.md) | Alchemy Signer vs Gnosis Safe |
| [SOLANA_VS_BASE_RWA_ADVISOR_RESEARCH.md](crypto/SOLANA_VS_BASE_RWA_ADVISOR_RESEARCH.md) | Chain choice for RWA |

### [testing/](testing/)

Test architecture, E2E personas, contract test specs, and quality automation.

| Document | Purpose |
|----------|---------|
| [TESTING_ARCHITECTURE.md](testing/TESTING_ARCHITECTURE.md) | Overall test strategy |
| [E2E_INVESTOR_PERSONAS.md](testing/E2E_INVESTOR_PERSONAS.md) | Investor journey personas |
| [CONTRACT_TEST_SPEC.md](testing/CONTRACT_TEST_SPEC.md) | Smart contract test catalog |
| [CODE_QUALITY_AUTOMATION.md](testing/CODE_QUALITY_AUTOMATION.md) | Linting, formatting, CI |

## Root Docs

- **RMINT_WHITE_PAPER_V5.md** — Protocol whitepaper
- **LAUNCH_PLAN.md** — Phased launch, gaps, roadmap
- **AI_AGENT_ARCHITECTURE.md** — RAA, AI Engine
- **ELYSIA_BUN_ARCHITECTURE.md** — API, server
- **SECURITY_ARCHITECTURE.md** — Auth, cookies, roles
- **Wireframes** — Auth, Chef, Admin, Investor, UI map
