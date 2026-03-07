# RMINT Website Redesign Recommendations

**Date:** February 2026  
**Purpose:** Align rmint.co/invest with RMINT White Paper V6; recommend whitepaper placement and content updates.

---

## 1. Current Website vs Whitepaper Gap Analysis

### 1.1 What rmint.co/invest Currently Says

| Section | Current Messaging |
|---------|-------------------|
| Hero | "Invest in newRestaurant chain" / "Run by Michelin Star Chefs and MasterChefs" |
| Value prop | "RMINT Security Token Creates New Private Market" — TradFi + DeFi crossover |
| How it works | Interoperability, Security/Compliance, Accessibility |
| CTA | "Join our exclusive waitlist" |
| External links | Gemini (security tokens), Brickken (RWA tokenization) |

### 1.2 What the Whitepaper Says (Missing on Website)

| Whitepaper Concept | Website Status |
|--------------------|----------------|
| **Three tokenization verticals** (private credit, restaurant operations, cashflow) | Not mentioned |
| **Invest, Earn, Leverage, Grow** | Only "Invest" implied |
| **Operational underwriting** | Not mentioned |
| **ROTs, RDTs, RMUSD** | Generic "security token" only |
| **AI-driven RAAs** | Not mentioned |
| **Protocol-as-POS / closed-loop** | Not mentioned |
| **$900B restaurant market** | Not mentioned |
| **ERC-3643 compliant** | Not mentioned |
| **Base L2** | Not mentioned |
| **30/30/30/10 allocation** | Not mentioned |
| **Michelin-star chefs** (Chef Sujan, Chef Akthar) | "Michelin Star Chefs" mentioned but not named |

---

## 2. Redesign Recommendations

### 2.1 Hero Section (Above the Fold)

**Current:** "Invest in newRestaurant chain" / "Run by Michelin Star Chefs and MasterChefs"

**Recommended:**

- **Headline:** "Invest in AI-Driven Restaurant Ownership"
- **Subheadline:** "Tokenized equity. Verifiable operations. Real yield."
- **Supporting line:** "Fractional ownership in chef-driven restaurants, with AI-managed operations and on-chain transparency."
- **Optional:** Add the three-pillar visual (Invest | Earn | Leverage | Grow) as quick-scan badges

**Rationale:** Aligns with whitepaper Executive Summary; "AI-driven" and "verifiable" differentiate from generic RWA.

---

### 2.2 Value Proposition Section

**Current:** "RMINT Security Token Creates New Private Market" — generic TradFi + DeFi.

**Recommended:** Replace with **"Three Tokenization Verticals"** (from Section 3.0):

| Vertical | One-line description |
|----------|----------------------|
| **Tokenizing Private Credit** | Investor USDC becomes ROTs/RDTs — compliant, fractional ownership |
| **Tokenizing Restaurant Operations** | AI agents manage ops; performance recorded on-chain |
| **Tokenizing Cashflow** | Revenue flows through smart contracts; distributions in USDC |

Add the **RMINT End-to-End Tokenization** diagram (from whitepaper Section 3.0) as a visual.

**Rationale:** This is the core differentiator; no other restaurant RWA platform articulates all three.

---

### 2.3 "How It Works" Section

**Current:** Interoperability, Security/Compliance, Accessibility (generic).

**Recommended:** Map to **Invest | Earn | Leverage | Grow**:

| Pillar | Copy |
|--------|------|
| **Invest** | Access fractional ownership (ROTs) or debt (RDTs) with as little as a few thousand dollars. ERC-3643 compliant, Reg D 506(c). |
| **Earn** | Receive yield from restaurant operations as USDC dividends. Performance driven by AI-optimized operations. |
| **Leverage** | Unlock liquidity by collateralizing ROTs to mint RMUSD — backed by operationally underwritten cash flows. |
| **Grow** | Benefit from capital appreciation as AI improves operations and the portfolio expands. |

**Rationale:** Directly from whitepaper Executive Summary; clearer than generic "interoperability."

---

### 2.4 Trust / Compliance Section

**Current:** "Security and Compliance: Adheres to stringent regulatory standards."

**Recommended:** Be specific:

- **ERC-3643 (T-REX)** — industry standard for regulated security tokens ($28B+ tokenized)
- **Reg D 506(c)** — accredited investors; 12-month lock-up enforced on-chain
- **Base L2** — sub-cent transactions; Coinbase on/off-ramp
- **On-chain identity** — KYC verified before any token transfer

**Rationale:** Builds credibility; shows technical and regulatory depth.

---

### 2.5 Market Opportunity (Optional Section)

**Recommended:** Add a short "Why Now" block:

- **$900B** US restaurant industry — largely illiquid and opaque
- **$36B+** tokenized RWA market (2025) — growing to $16T by 2030
- **First-mover** in tokenized restaurant equity with AI operational underwriting

**Rationale:** From whitepaper Section 1; supports "why this matters."

---

### 2.6 Remove or Soften

- **"Security tokens are best of ICO/IPO"** — Replace with: "Tokenized securities combine regulatory compliance with blockchain efficiency."
- **External links (Gemini, Brickken)** — Keep as optional "Learn more" in footer; don't make them central.
- **"Win $1000 Gift Card"** — Consider moving below the fold or to a separate referral section so it doesn't compete with the investment narrative.

---

## 3. Where to Put the Whitepaper

### 3.1 Recommended Placement

| Location | Purpose |
|----------|---------|
| **Primary: Footer** | "Whitepaper" link in site footer (next to Legal, Privacy, Contact) |
| **Secondary: Invest page** | "Read the Whitepaper" button in a "Resources" or "Learn More" section, below the main CTA |
| **Tertiary: Documents section** | If you have an investor dashboard or documents list (e.g., DocumentsList.tsx), ensure Whitepaper links to the actual PDF/URL |

### 3.2 Whitepaper URL Options

| Option | URL | Pros | Cons |
|--------|-----|------|------|
| **A. Host on rmint.co** | `https://rmint.co/whitepaper` or `https://rmint.co/docs/whitepaper` | Owned, fast, branded | Need to host PDF or render MD |
| **B. Static PDF** | `https://rmint.co/whitepaper.pdf` or `https://assets.rmint.co/whitepaper.pdf` | Simple, downloadable | No in-browser reading |
| **C. GitHub/Notion** | Link to repo or Notion page | No hosting | Less branded, external dependency |
| **D. DocSend** | `https://docsend.com/view/...` | Analytics, gated access | Third-party, may require email |

**Recommendation:** **Option A or B** — Host the PDF at `https://rmint.co/whitepaper` (or `/whitepaper.pdf`). Add the whitepaper PDF to the site's `public/` or CDN.

### 3.3 Specific UI Placement

1. **Footer (all pages):**
   ```
   Resources: Whitepaper | FAQ | Contact
   ```

2. **Invest page — "Resources" or "Before You Invest" section:**
   ```
   Understand the protocol:
   [Download Whitepaper (PDF)]  [Read Executive Summary]
   ```

3. **Investor dashboard / DocumentsList:**  
   The `DocumentsList` component already has a "Whitepaper" item. Ensure it links to the live whitepaper URL (e.g., `href="/whitepaper"` or `href="https://rmint.co/whitepaper"`).

---

## 4. Executive Summary for Website (Condensed)

If you add a "Read Executive Summary" option (shorter than full PDF), use this 150-word version:

> **RMINT** is an AI-driven DeFi protocol for restaurant investment. We tokenize three things: (1) **private credit** — your investment becomes ROTs or RDTs; (2) **restaurant operations** — AI agents manage daily ops, with performance recorded on-chain; (3) **cashflow** — revenue flows through smart contracts to you as USDC.
>
> Invest in fractional restaurant ownership with as little as a few thousand dollars. Earn yield from operations. Leverage illiquid capital by minting RMUSD against your ROTs. Grow as AI improves operations and the portfolio expands.
>
> ERC-3643 compliant. Reg D 506(c). Base L2. [Read full whitepaper →]

---

## 5. Implementation Checklist

| Task | Priority | Notes |
|------|----------|-------|
| Add whitepaper PDF to site (e.g., `/whitepaper.pdf`) | P0 | Place PDF in public or CDN |
| Add "Whitepaper" link to footer | P0 | All pages |
| Update Invest page hero with "AI-Driven" + three verticals | P1 | Core messaging |
| Replace "How it works" with Invest/Earn/Leverage/Grow | P1 | |
| Add Three Tokenization Verticals diagram | P1 | From whitepaper Section 3.0 |
| Add trust/compliance bullets (ERC-3643, Reg D, Base) | P2 | |
| Add "Resources" section with whitepaper button on Invest page | P2 | |
| Wire DocumentsList "Whitepaper" to actual URL | P2 | In investor-card components |
| Optional: Add "Executive Summary" page | P3 | Condensed 150-word version |
| Optional: Add market opportunity ($900B, $36B) | P3 | |

---

## 6. If rmint.co Is a Different Stack (e.g., Webflow, WordPress)

If rmint.co is **not** the Next.js app in this repo:

1. **Content updates** — Apply the copy changes above in your CMS or page builder.
2. **Whitepaper hosting** — Upload `RMINT_WHITE_PAPER_V6.pdf` to your host's file storage or CDN, then link to it (e.g., `https://rmint.co/whitepaper.pdf`).
3. **Diagram** — Export the "RMINT End-to-End Tokenization" diagram as an image (PNG/SVG) and add it to the Invest page.

---

## 7. Summary

| Before | After |
|--------|-------|
| Generic "security token" + TradFi/DeFi | Three tokenization verticals + Invest/Earn/Leverage/Grow |
| "Interoperability, Security, Accessibility" | ERC-3643, Reg D, Base L2, on-chain identity |
| No whitepaper link | Whitepaper in footer + Invest page Resources |
| "Michelin Star Chefs" (unnamed) | Keep; optionally add chef names from whitepaper Section 21 |

The goal: **rmint.co/invest should read like a crisp, visual summary of the whitepaper** — so visitors who want depth can click through to the full document.
