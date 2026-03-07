# Testing Documentation

Test architecture, E2E personas, contract specs, and quality automation.

## Contents

| Document | Purpose |
|----------|---------|
| [TESTING_ARCHITECTURE.md](TESTING_ARCHITECTURE.md) | Overall test strategy, Playwright, auth |
| [E2E_INVESTOR_PERSONAS.md](E2E_INVESTOR_PERSONAS.md) | Investor journey personas, seed data |
| [CONTRACT_TEST_SPEC.md](CONTRACT_TEST_SPEC.md) | Smart contract test catalog |
| [CODE_QUALITY_AUTOMATION.md](CODE_QUALITY_AUTOMATION.md) | Linting, formatting, CI |

## Test Layout

```
tests/
├── webapp/          # Web app E2E (Playwright)
├── security/        # Auth, roles, middleware
├── blockchain/      # Smart account, signing
├── journeys/        # Full user journeys
├── data/            # Seed data, personas
└── helpers/         # Auth cookies, test utilities
```
