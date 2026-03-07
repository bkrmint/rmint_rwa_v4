# App Store & Play Store: Crypto Payment Hurdles & Workarounds

**Version:** 1.0  
**Date:** February 21, 2026  
**Purpose:** Deep research on why crypto payments in mobile apps are problematic for App Store/Play Store approval, and how to circumvent via web redirect + prepaid wallet model. Supports RMINT's decision: no crypto in-app at first launch; redirect to web for crypto; app-specific prepaid wallet ($50 steps).

---

## Executive Summary

| Constraint | Reason | RMINT Strategy |
|------------|--------|----------------|
| **No crypto payment in app** | Apple prohibits crypto as payment for digital content; Google requires licensing for crypto exchanges/wallets. Both create review risk. | Redirect to website for any crypto transaction |
| **Prepaid wallet** | User wants SaaS-style top-up ($50 steps) for "other features" | In-app balance funded by **card/Apple Pay only** (allowed for physical goods). Crypto top-up happens on web. |
| **First launch** | App Store approval is a "big headache" — avoid anything that triggers crypto/financial review | App ships with card/Apple Pay + prepaid balance. Crypto = web-only. |

---

## 1. Apple App Store: The Hurdles

### 1.1 Guideline 3.1.1 — In-App Purchase & Crypto Prohibition

**Exact wording (from [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)):**

> "If you want to unlock features or functionality within your app... you must use in-app purchase. **Apps may not use their own mechanisms to unlock content or functionality, such as license keys, augmented reality markers, QR codes, cryptocurrencies and cryptocurrency wallets, etc.**"

**Implication:** Crypto cannot be used to unlock digital content or app functionality. Apple treats it like "license keys" — a bypass of IAP.

### 1.2 Guideline 3.1.3(e) — Physical Goods Exception

For **physical goods and services consumed outside the app** (e.g., restaurant meals, food delivery):

- You **must use payment methods other than in-app purchase**
- Allowed: **Apple Pay** or **traditional credit card entry**
- IAP is **not** required for physical goods

**RMINT case:** Restaurant meals = physical goods. So theoretically, you could use Apple Pay or card in-app. But the guideline says "Apple Pay or traditional credit card" — it does **not** say "cryptocurrency." Apple has not explicitly blessed crypto for physical goods.

### 1.3 Guideline 3.1.5 — Cryptocurrency Apps

| Sub-rule | What's Allowed | What's Not |
|----------|----------------|------------|
| **Wallets** | Virtual currency storage — if developer is enrolled as **organization** | Consumer apps with wallet + payments = high scrutiny |
| **Exchanges** | Transactions on approved exchanges — **only in jurisdictions where app has licensing** | Unlicensed = rejection |
| **ICOs, futures** | Only from banks, FCMs, approved financial institutions | Everyone else = reject |
| **Mining** | Off-device only | On-device = reject |
| **Crypto for tasks** | — | No crypto for downloading apps, referrals, etc. |

**Licensing burden:** Crypto exchange apps (Coinbase, Robinhood) must prove "appropriate licensing and permissions" in **every country** where the app is available. For a new app, this is a major hurdle.

### 1.4 Prepaid Balance / "Wallet" Risk

**From developer forums:** Apps that let users "fund a balance externally and use it for in-app purchases" have been **rejected under 3.1.1**. Apple's logic: external payment → credits → unlocks in-app spending = bypassing IAP.

**Gray area:** If the balance is used for **physical goods** (meals), the 3.1.3(e) exemption applies. But the **funding** of that balance matters:
- **Funded in-app via card/Apple Pay** → Likely OK (physical goods payment)
- **Funded on web via crypto** → Risk: Apple may see "external payment unlocks in-app functionality"

**Safest approach:** Prepaid balance in app = funded **only** by card/Apple Pay in-app. Crypto top-up = web-only, and when user pays with crypto, the **entire transaction** happens on web (no balance in app from crypto).

### 1.5 External Link / Redirect (US, Post-2024)

After Epic v. Apple and regulatory pressure, Apple allows:
- **Link to developer's website** for purchasing digital goods (with StoreKit External Purchase Link Entitlement)
- Link must open in **Safari** (not in-app webview)
- Apple shows a **disclosure sheet** ("You're leaving the app...")
- For **US storefront**, developers can include "buttons, external links, or other calls to action that direct customers to purchasing mechanisms other than in-app purchase" — **without** the entitlement (per 3.1.1(a))

**For physical goods:** 3.1.3(e) already allows external payment (card, Apple Pay). A link to a **web checkout** for physical goods is generally acceptable — many food delivery apps do this for certain flows.

**For crypto:** No entitlement explicitly allows "pay with crypto on our website." But a generic "Complete payment on web" link that opens Safari is **low risk** if:
- The app does not mention "crypto" or "cryptocurrency" in the link text or UI
- The link is framed as "Pay on web" or "Other payment options"
- The actual crypto flow is entirely on the website

---

## 2. Google Play Store: The Hurdles

### 2.1 Cryptocurrency Exchanges and Software Wallets Policy

**Source:** [Google Play Cryptocurrency Policy](https://support.google.com/googleplay/android-developer/answer/16329703)

| Requirement | Detail |
|-------------|--------|
| **Declaration** | Must declare app as "cryptocurrency exchange" and/or "software wallet" in Financial Features Declaration |
| **Licensing** | Must comply with local laws in each country. Key jurisdictions: |
| | **US:** FinCEN MSB + state money transmitter |
| | **UK:** FCA registration |
| | **EU:** Per-member-state requirements |
| | **Canada:** FINTRAC |
| | **Japan:** FSA |
| | **South Korea:** VASP report to KFIU |
| | **Hong Kong:** SFC Type 1 + 7 |
| | Plus UAE, Switzerland, Thailand, Philippines, Israel, South Africa, etc. |

**Implication:** If your app facilitates crypto transactions (wallet, payments), you must declare it and prove licensing. For a new restaurant app, this is a significant barrier.

### 2.2 Non-Custodial Wallets

Non-custodial wallets (user holds keys) may fall **outside** the exchange/wallet policy in some cases — but they still need to avoid facilitating "exchange" or "payment" in a way that triggers financial regulations.

### 2.3 Blockchain-Based Content

Separate policy for "blockchain-based content" (NFTs, etc.). Apps that sell or transfer digital assets may need additional compliance.

---

## 3. Why First Launch Without Crypto In-App Makes Sense

| Factor | Impact |
|--------|--------|
| **Review speed** | Apps with crypto/financial features get extra scrutiny; delays common |
| **Rejection risk** | One rejection = resubmit, explain, wait. Multiple rejections = launch delayed |
| **Licensing** | Crypto = money transmission. May need MSB, state licenses before listing |
| **Ongoing compliance** | Policy changes, new country requirements = maintenance burden |
| **Focus** | Ship core experience (ordering, prepaid balance, card) first; add crypto via web |

**Recommendation:** Ship app with **card/Apple Pay + in-app prepaid balance (card-funded)**. Crypto = "Pay on web" redirect. No crypto code in app binary.

---

## 4. RMINT Wallet: Web-Only Architecture (Recommended)

**Decision:** Keep the RMINT wallet entirely on the web. The app only contains a link that opens the wallet in Safari. This eliminates virtually all App Store/Play Store hurdles.

### 4.1 Why Web-Only Wallet Works

| Benefit | Explanation |
|---------|-------------|
| **No crypto in app** | App binary has zero wallet SDK, no signing, no contract calls. |
| **Low review risk** | App is not "facilitating" crypto — it opens a URL. |
| **Single wallet surface** | One wallet for web and mobile; no duplicate logic. |
| **Future-proof** | New features (RMUSD, DeFi, etc.) live on web; no app updates needed. |

### 4.2 Architecture

```
APP (App Store / Play Store compliant)
├── "Open RMINT Wallet" → opens Safari → wallet.rmint.com
├── "Pay with RMUSD" at checkout → opens Safari → wallet.rmint.com/pay?orderId=xxx&amount=45
├── Deep link back: rmint://wallet-done?orderId=xxx&status=paid
└── No wallet UI, no balance display, no crypto logic in app

WEB (wallet.rmint.com)
├── Full wallet: balance, add funds (crypto), send, history
├── Pay for order: /pay?orderId=xxx&amount=45
├── Prepaid top-up: add $50 RMUSD
└── Works on desktop and mobile browser
```

### 4.3 What to Avoid in the App

- **Don't show RMUSD balance** — could be seen as "unlocking" based on crypto.
- **Don't open wallet in WebView** — use Safari/external browser.
- **Don't add wallet SDKs or signing flows** in the app.

### 4.4 Optional: Link-Only Teaser

If desired, a minimal in-app hint: *"Manage your RMUSD in your wallet"* [Open Wallet →]. No balance, no spend-from-app; just a link.

---

## 5. Workaround Architecture: Web Redirect + Prepaid Wallet

### 5.1 Flow Overview

```
IN-APP (App Store / Play Store compliant):
├── Order food (menu, cart, checkout)
├── Pay with: Card, Apple Pay, or Prepaid Balance
├── Prepaid Balance: Top up with Card/Apple Pay in-app ($50, $100, etc.)
└── "Pay with crypto" / "Open RMINT Wallet" → Button opens Safari → wallet.rmint.com

ON WEB (wallet.rmint.com):
├── Full RMINT wallet: balance, add funds, send, pay for orders
├── User completes crypto payment (RMUSD/USDC)
├── Backend confirms tx, marks order paid
├── Redirect: rmint://wallet-done?orderId=xxx&status=paid
└── App: Receives deep link, shows "Payment confirmed"
```

### 5.2 Prepaid Wallet: Two Models

| Model | Funding | Spending | App Store Risk |
|-------|---------|---------|----------------|
| **A. Card-only balance** | User adds $50 via card/Apple Pay in-app | Spends on meals in-app | Low — physical goods, standard payment |
| **B. Crypto-to-balance** | User adds $50 via crypto on web → balance appears in app | Spends on meals in-app | **High** — external payment unlocks in-app spend |

**Recommendation:** Use **Model A** for first launch. Balance is funded only in-app with card/Apple Pay. Crypto payments do **not** create in-app balance — they pay for a specific order on web, and the app is notified of payment completion.

### 5.3 Crypto Payment Flow (Web-Only)

1. User in app: taps "Pay with crypto"
2. App opens Safari: `https://pay.rmint.com/checkout?orderId=xxx&amount=45.00&returnUrl=rmint://payment-done`
3. Web page: Connect wallet (WalletConnect, etc.), pay RMUSD/USDC
4. Backend: Verify tx, update order status
5. Redirect: `rmint://payment-done?orderId=xxx&status=paid`
6. App: Receives deep link, shows "Payment confirmed," order complete

**Critical:** The app never initiates a crypto transaction. It only opens a URL and handles the return. No wallet SDK, no contract calls in the app.

### 5.4 Prepaid Wallet ($50 Steps) — "SaaS Style"

**User intent:** "I want to prepay like SaaS — $50 at a time — for other features."

**Interpretation:** User tops up a balance in steps (e.g., $50, $100, $250) and uses it for:
- Meals at RMINT restaurants
- Possibly: subscription-like features, priority booking, etc.

**Implementation:**
- In-app: "Add $50" / "Add $100" / "Add $250" — payment via card/Apple Pay
- Balance stored server-side, associated with user account
- Spending: at checkout, user selects "Use balance" — amount deducted
- **No crypto in this flow** — keeps app store compliant

**Crypto alternative:** If user wants to "prepay with crypto," that happens on web:
- User goes to pay.rmint.com/add-funds
- Pays $50 in RMUSD
- Backend credits their account
- **Risk:** Balance now funded by crypto. When spent in app, Apple could argue "external payment unlocked in-app functionality."

**Mitigation:** Either (a) don't allow crypto-funded balance for first launch, or (b) treat crypto top-up as "pay for specific future orders" (escrow-style) rather than generic balance. Legal review recommended.

---

## 6. Implementation Checklist

### 6.1 App (First Launch)

- [ ] Checkout: Card, Apple Pay, Prepaid Balance (card-funded only)
- [ ] Prepaid top-up: $50, $100, $250 — card/Apple Pay in-app
- [ ] "Pay with crypto" / "Open RMINT Wallet" → `openURL("https://wallet.rmint.com/...")` — opens Safari
- [ ] Deep link handler: `rmint://payment-done?orderId=...&status=paid`
- [ ] No wallet SDK (WalletConnect, etc.) in app
- [ ] No "crypto," "RMUSD," "USDC" in App Store metadata (optional — can mention "crypto" if it's clearly web-only)
- [ ] App Review notes: "Physical goods (restaurant meals). Payment: card, Apple Pay, prepaid balance. External link for alternative payment opens in Safari."

### 6.2 Web (wallet.rmint.com)

- [ ] Full wallet: balance, add funds, send, pay for orders
- [ ] Pay for order: /pay?orderId=xxx&amount=45 — wallet connect, pay RMUSD/USDC
- [ ] Return URL / deep link after payment
- [ ] Mobile-responsive — user on phone, opened from app

### 6.3 Backend

- [ ] Order creation (from app)
- [ ] Payment confirmation (from web tx)
- [ ] Webhook or poll for app to learn "order paid"
- [ ] Balance management (card-funded in-app; crypto-funded if allowed later)

---

## 7. App Store Submission Notes (Suggested)

**For App Review:**

> "RMINT is a restaurant ordering app. Users purchase physical goods (meals) consumed at the restaurant. Per Guideline 3.1.3(e), we use payment methods other than in-app purchase: Apple Pay and credit card. We also offer a prepaid balance that users can top up in-app via Apple Pay or card ($50, $100, $250). For users who prefer to pay via our website, we provide a link that opens in Safari to complete payment. The app does not process cryptocurrency transactions; any alternative payment is completed entirely on our web platform."

---

## 8. Summary: Hurdles vs Workarounds

| Hurdle | Workaround |
|--------|------------|
| Apple prohibits crypto to unlock digital content | RMINT sells physical goods (meals) — 3.1.3(e) applies; no IAP needed |
| Apple hasn't explicitly allowed crypto for physical goods | Don't process crypto in app; redirect to web |
| Google requires crypto licensing | Don't facilitate crypto in app; web handles it |
| Prepaid balance funded by crypto = risk | First launch: balance funded by card/Apple Pay only |
| App Store review delay | No crypto in binary = faster, lower-risk review |
| User wants crypto payment | "Pay with crypto" / "Open RMINT Wallet" → Safari → wallet.rmint.com → deep link back |

---

## 9. References

- [Apple App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) — 3.1.1, 3.1.3(e), 3.1.5
- [Google Play Cryptocurrency Policy](https://support.google.com/googleplay/android-developer/answer/16329703)
- [Stripe: Link out for in-app purchases](https://docs.stripe.com/mobile/digital-goods)
- [Apple Developer Forums: Physical Goods](https://developer.apple.com/forums/thread/117745)
- [Apple Developer Forums: Crypto wallet rejection](https://developer.apple.com/forums/thread/765347)
- [NatLawReview: FinTech and Crypto App Approvals](https://natlawreview.com/article/long-and-winding-road-navigating-fintech-and-crypto-app-approvals-apple-store)
- [CRYPTO_NATIVE_PAYMENTS_RMINT_RESEARCH.md](CRYPTO_NATIVE_PAYMENTS_RMINT_RESEARCH.md) — payment vision, Protocol-as-POS
