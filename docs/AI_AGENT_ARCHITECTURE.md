# RMINT Multi-Agent AI Architecture

**Version:** 2.0
**Date:** February 18, 2026
**Status:** Implementation-Ready -- Framework Decisions Finalized
**Depends On:** `docs/LAUNCH_PLAN.md`, `docs/SPEC_CHANGES.md`, `docs/aistudio.md`

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Industry Context & Competitive Landscape](#2-industry-context--competitive-landscape)
3. [Core Philosophy: Anchor Screens + Agent Chat](#3-core-philosophy-anchor-screens--agent-chat)
4. [Multi-Agent Architecture Design](#4-multi-agent-architecture-design)
5. [Agent Definitions](#5-agent-definitions)
6. [Copilot Sidebar Design](#6-copilot-sidebar-design)
7. [Screen Classification: Anchor vs. Agent-Driven](#7-screen-classification-anchor-vs-agent-driven)
8. [Technical Implementation Architecture](#8-technical-implementation-architecture)
9. [RMINT MCP Server](#9-rmint-mcp-server)
10. [Strategic Utility & Differentiation](#10-strategic-utility--differentiation)
11. [The 30% AI Equity Stake -- Making It Real](#11-the-30-ai-equity-stake----making-it-real)
12. [Phased Implementation](#12-phased-implementation)
13. [Agent Interaction Examples](#13-agent-interaction-examples)
14. [Decisions Made & Remaining Open Questions](#14-decisions-made--remaining-open-questions)

---

## 1. Executive Summary

The RMINT platform is re-architected as a **multi-agent AI system** where a persistent chat sidebar, powered by 6 specialized AI agents, sits alongside every dashboard screen. The approach follows a clear principle:

> **Anchor screens provide the visual context. The chat does the rest of the work.**

Instead of building 141 screens (76 of which are still planned), we build ~30 high-quality "anchor" screens that give users visual grounding -- dashboards, portfolios, forms -- and let the AI agents handle everything else through conversation: compliance workflows, risk analysis, portfolio advice, transaction execution, operational recommendations, and financial reporting.

This transforms the 30% AI Engine equity stake (defined in `aistudio.md` v0.6) from an abstract concept into a tangible, measurable, value-generating system. The AI doesn't just sit on a dashboard -- it actively manages risk, optimizes operations, advises investors, and executes transactions.

**Key outcomes:**
- ~40 planned screens reduced to simple data views + chat, saving 8-12 weeks of development
- AI pre-screening of KYC reduces manual review time by 60-80%
- Proactive risk alerts instead of reactive dashboards
- Natural language transactions ("Buy 100 tokens of Pasta Palace") via smart accounts
- First RWA platform where AI is a first-class equity-holding participant with skin in the game

---

## 2. Industry Context & Competitive Landscape

The convergence of AI agents and RWA tokenization is accelerating rapidly. As of February 2026, the competitive landscape shows clear trends:

### 2.1 Major Moves in RWA + AI

**Securitize -- MCP Server for AI Access to On-Chain Assets (October 2025)**

Securitize, the largest RWA tokenization platform ($10B+ tokenized), launched an open-source MCP (Model Context Protocol) server that gives AI agents direct access to on-chain tokenized asset data, including BlackRock's BUIDL fund and Apollo's ACRED. The MCP server acts as a "Rosetta Stone" translating LLM instructions into executable blockchain queries and transactions. This enables AI agents to autonomously manage RWA portfolios and execute trades 24/7 -- essentially creating decentralized "robo-advisors" for tokenized securities.

**Plume + 0G -- RWAI Agents (March 2025)**

Plume (the first full-stack L1 RWA Chain with 180+ RWA projects) partnered with 0G (AI-native blockchain infrastructure) to launch "RWAI Agents" -- a suite of AI-driven agents for:
- Automated RWA tokenization workflows
- On-chain and off-chain research and reporting
- DeFi vault management and liquidity optimization
- Scalable infrastructure for institutional and retail investors

**Brian AI -- Natural Language to Blockchain Transactions**

Brian AI provides a natural language interface to blockchain operations. Users say "swap 10 USDC for ETH on Ethereum" and the agent parses intent, constructs the transaction, and executes. Brian released a specialized Web3 LLM (Brian-8B, built on Llama-3.1) that outperforms general-purpose LLMs for blockchain intent recognition, Solidity code generation, and Web3 Q&A.

**Eliza / ai16z -- Open Source TypeScript Agent Framework**

The Eliza framework, developed by ai16z, is the leading open-source TypeScript framework for building autonomous crypto AI agents. Over 10,000 agents have been deployed. Its modular plugin system supports 90+ integrations for blockchain operations across Solana, Ethereum, and EVM chains. Key design patterns: character-based personality files, intent-based action pipelines, persistent memory, and multi-agent coordination.

**Newton Protocol -- Compliance Engine for AI Agents**

Newton Protocol addresses a critical gap: compliance guardrails for AI agents operating in financial markets. It provides a decentralized policy engine for programmable compliance across institutional DeFi, stablecoins, and RWAs. This is directly relevant to RMINT's regulated securities environment.

**SEC Whitepaper on AI-Driven Financial Paradigms (August 2025)**

The SEC's Crypto Asset Task Force published a whitepaper outlining how AI-driven systems can integrate with RWA tokenization while maintaining compliance with securities law. This signals regulatory openness to AI agents operating in tokenized securities -- a green light for RMINT's approach.

### 2.2 The Gap Nobody Has Filled

No RWA platform has built a multi-agent system that is a **first-class equity-holding participant** in the underlying real-world assets. Every platform above treats AI as a utility layer -- a tool that reads data or executes trades. RMINT's 30% AI Engine equity stake is structurally unique: the AI has skin in the game. The multi-agent architecture operationalizes that stake by making the AI's contributions measurable, transparent, and directly tied to restaurant performance.

### 2.3 Chat-Based DeFi Interfaces (DeFAI)

The DeFAI (Decentralized Finance + AI) sector reached ~$1B in valuation by early 2025. Key implementations:

- **Edwin**: Blends wallet connection with AI chatbot via an "AI terminal." Users connect browser wallets (Phantom, MetaMask) to execute DeFi trades through conversation. Non-custodial, browser-based.
- **Lit Agent Wallet**: Decentralized key management with AI agent execution. Keys split into distributed fragments, users maintain control through on-chain policy registries.
- **Blormmy**: Agentic wallet using Trusted Execution Environments (TEEs). Natural language interfaces via chat, Twitter bot, and Chrome extension.

Common pattern across all: **non-custodial transaction signing, natural language intent parsing, multi-chain support, and integration with existing wallet infrastructure.**

---

## 3. Core Philosophy: Anchor Screens + Agent Chat

### 3.1 The Problem with 141 Screens

The current `UI_SCREEN_MAP.md` identifies 141 total screens (65 built, 76 planned). Building all 76 remaining screens as traditional UIs would take many months and create a complex, navigation-heavy application that users would struggle to learn.

### 3.2 The Solution: Three-Layer Copilot Architecture

**Layer 1: Anchor Screens (~30 screens)**

These are high-quality, visually rich screens that provide context and grounding:
- Dashboards with key metrics and charts
- Portfolio views with holdings and performance
- Browse/search screens for discovering opportunities
- Forms for structured data entry (KYC, onboarding, profile)
- Campaign pages for public-facing marketing

Anchor screens answer: "Where am I? What's the big picture?"

**Layer 2: AI Copilot Sidebar (persistent right panel, bidirectional)**

The copilot sidebar is not a standalone chatbot -- it is **bidirectionally connected** to the center screen. The agent can read what the user sees and act on it:
- **Read the screen**: The agent knows what page the user is on, what data is displayed, what forms are empty/filled (via `useCopilotReadable` hooks on each screen)
- **Modify the screen**: The agent can navigate to pages, open modals, fill form fields, trigger buttons, refresh data (via `useCopilotAction` hooks on each screen)
- **React to the user**: When the user clicks something or navigates, the agent's context updates automatically

The chat answers: "What do I need to know? What should I do? **Do it for me.**"

**Layer 3: Agent-Driven Minimal Screens**

For the ~40 planned screens that are primarily data views, build lightweight pages (50-100 lines) that show a simple summary and rely on the copilot for deep interactions. Each minimal screen registers its data with `useCopilotReadable` and its actions with `useCopilotAction`, and the copilot handles the intelligence layer.

### 3.3 Why This Works

1. **Users don't need to learn 141 screens** -- they learn ~30 screens and ask the chat for everything else
2. **Development effort drops dramatically** -- ~40 screens become simple data views or are eliminated entirely
3. **The AI agents have actual work to do** -- justifying the 30% equity stake with tangible utility
4. **Flexibility** -- new capabilities can be added as agent tools without building new screens
5. **Industry alignment** -- this is exactly where Securitize, Plume, and the DeFAI sector are heading

---

## 4. Multi-Agent Architecture Design

### 4.1 Agent Topology

Instead of a monolithic AI, RMINT deploys **6 specialized agents** coordinated by an **Orchestrator**:

```
                         ┌──────────────────────┐
                         │    Chat Sidebar       │
                         │   (User Interface)    │
                         └──────────┬───────────┘
                                    │
                         ┌──────────▼───────────┐
                         │    Orchestrator       │
                         │  (Intent Router)      │
                         │                       │
                         │  Classifies intent    │
                         │  Selects agent(s)     │
                         │  Manages context      │
                         └──────────┬───────────┘
                                    │
              ┌─────────────────────┼─────────────────────┐
              │                     │                     │
    ┌─────────▼─────────┐ ┌───────▼────────┐ ┌──────────▼──────────┐
    │  Compliance Agent  │ │  Risk Mgmt     │ │  Portfolio Advisory  │
    │                    │ │  Agent         │ │  Agent               │
    │  KYC/AML           │ │                │ │                      │
    │  Transfer Rules    │ │  Health Scores │ │  Investor Q&A        │
    │  Whitelist/Blacklist│ │  Early Warnings│ │  Recommendations     │
    │  SAR Generation    │ │  Stress Testing│ │  Market Insights     │
    └────────────────────┘ └────────────────┘ └──────────────────────┘
              │                     │                     │
    ┌─────────▼─────────┐ ┌───────▼────────┐ ┌──────────▼──────────┐
    │  Operations Agent  │ │  Treasury/     │ │  Transaction Agent   │
    │  (Chef-Facing)     │ │  Finance Agent │ │                      │
    │                    │ │                │ │  Natural Language     │
    │  Menu Engineering  │ │  Revenue Dist  │ │  → Smart Account Tx  │
    │  Supply Chain      │ │  NAV / Oracle  │ │  Human Confirmation  │
    │  Staffing          │ │  Collateral    │ │  Status Tracking     │
    └────────────────────┘ └────────────────┘ └──────────────────────┘
              │                     │                     │
              └─────────────────────┼─────────────────────┘
                                    │
                         ┌──────────▼───────────┐
                         │    Data & Execution   │
                         │    Layer               │
                         │                        │
                         │  RMINT MCP Server      │
                         │  (On-Chain + Off-Chain) │
                         │  Smart Account (4337)  │
                         └────────────────────────┘
```

### 4.2 Agent Communication Patterns

**Direct routing (most common):** User query → Orchestrator → Single agent → Response

**Multi-agent collaboration:** User query → Orchestrator → Agent A calls Agent B → Combined response

Example: Investor asks "Buy 100 tokens of Pasta Palace"
1. Orchestrator routes to **Portfolio Advisory Agent** (investment context)
2. Portfolio Agent checks eligibility → delegates to **Compliance Agent** (KYC/whitelist check)
3. Compliance Agent confirms eligibility → returns to Portfolio Agent
4. Portfolio Agent constructs intent → delegates to **Transaction Agent** (execution)
5. Transaction Agent builds tx → renders confirmation card → waits for user approval

**Autonomous/scheduled:** Risk Agent runs hourly health checks → triggers alerts to Orchestrator → pushes notification to relevant users' chat

---

## 5. Agent Definitions

### 5.1 Compliance Agent

**Purpose:** Automate and assist with KYC/AML, investor accreditation, transfer restrictions, and regulatory compliance.

**Trigger conditions:**
- KYC submission received (webhook from Sumsub/Synaps)
- Transfer attempt on regulated token
- New investor onboarding
- Admin/compliance officer chat query
- Periodic suspicious activity scan

**Capabilities:**
- Automated KYC document review and pre-screening before human approval
- Accredited investor verification workflow (Parallel Markets integration)
- Jurisdiction-based transfer restriction checks against IdentityRegistry
- Suspicious activity detection and SAR (Suspicious Activity Report) draft generation
- Real-time whitelist/blacklist management
- Compliance report generation on demand
- Transfer eligibility checks ("Can wallet 0xABC buy tokens of Restaurant X?")

**Data sources:**
- KYC provider API (Sumsub or Synaps)
- `IdentityRegistry.sol` contract (on-chain whitelist)
- `ComplianceModule.sol` contract (transfer rules)
- `kyc_submissions` database table
- `transactions_log` database table

**Actions the agent can take:**
- Flag or pre-approve KYC submissions (final approval requires human)
- Trigger `registerIdentity()` on IdentityRegistry contract
- Recommend account freezes (execution requires admin approval)
- Generate compliance reports (PDF/markdown)
- Answer compliance queries in natural language

**Screens replaced or reduced:**
- `/compliance/dashboard` → Chat query: "Show me compliance overview"
- `/compliance/kyc-review-queue` → Chat query: "Pending KYC reviews"
- `/compliance/search-kyc` → Chat query: "Look up KYC for wallet 0xABC"
- `/compliance/transaction-monitoring` → Chat query: "Any suspicious activity this week?"
- `/compliance/generate-reports` → Chat query: "Generate compliance report for Q1"
- `/compliance/audit-trails` → Chat query: "Show audit trail for Restaurant X"
- `/compliance/global-whitelist` → Chat query: "Is wallet 0xABC whitelisted?"
- `/compliance/restaurant-whitelists` → Chat query: "Who's whitelisted for Pasta Palace sale?"
- `/compliance/regulatory-updates` → Chat query: "Any regulatory changes I should know about?"
- `/compliance/platform-policies` → Chat query: "What are our current transfer restrictions?"
- `/compliance/kyc-tiers` → Chat query: "What KYC tier does wallet 0xABC have?"

**Total: 11 planned screens → 1 minimal anchor screen + Compliance Agent chat**

---

### 5.2 Risk Management Agent

**Purpose:** Monitor restaurant financial health, assess debt/equity risk, provide early warnings, and generate risk scores. This is the core justification for the 30% AI equity stake.

**Trigger conditions:**
- Periodic (hourly/daily health checks)
- Threshold breach (revenue drop, cost spike, debt coverage ratio below target)
- Manual query from any role
- New financial report submission from chef

**Capabilities:**
- Restaurant financial health scoring (composite score from revenue trends, COGS, labor costs, customer traffic)
- Debt service coverage ratio (DSCR) monitoring for each restaurant
- Token valuation risk assessment (is the token overvalued relative to fundamentals?)
- Early warning system (alerts before problems materialize, not after)
- Stress testing scenarios for collateral and liquidation (Phase 3, RMUSD)
- Portfolio-level risk aggregation across all RMINT restaurants
- Comparative benchmarking between restaurants in the RMINT network
- Risk score that feeds into the Price Oracle for token valuation

**Data sources:**
- POS system feeds (Square, Toast, Clover APIs) -- revenue, COGS, labor, customer count
- Financial reports database (chef-submitted reports)
- On-chain treasury balances (Safe SDK)
- Oracle data (if available)
- `restaurants` and `investor_holdings` database tables
- Historical performance data

**Actions the agent can take:**
- Generate risk reports (per restaurant or portfolio-wide)
- Push alerts to relevant users (admin, investors, chefs)
- Recommend operational changes to chef (via Operations Agent)
- Update risk scores used by Price Oracle contract
- Flag restaurants for administrative review
- Generate stress test scenarios

**Who sees it:**
- **Investors:** "What's the risk score of my portfolio?" → Summarized risk with explanations
- **Chefs:** "Am I at risk of missing debt service?" → Early warning with mitigation suggestions
- **Admins:** "Which restaurants need attention?" → Ranked list with health scores

---

### 5.3 Portfolio Advisory Agent

**Purpose:** Serve as a personal financial advisor for investors, answering questions about holdings, recommending opportunities, and guiding transactions.

**Trigger conditions:**
- Investor chat query
- Portfolio events (dividends available, new offerings, token sale opening/closing)
- Proactive notifications (price changes, risk score changes)

**Capabilities:**
- Answer investor questions in natural language:
  - "How is my portfolio performing?"
  - "When is my next dividend?"
  - "What's the risk score of Bistro Nouveau?"
  - "How much have I earned this year?"
- Personalized investment recommendations based on risk profile, current portfolio, and available offerings
- Dividend claim guidance and execution (delegates to Transaction Agent)
- Tax document generation assistance
- Market insights from on-chain data analysis
- Portfolio diversification suggestions
- Token lock-up status and unlock date tracking

**Data sources:**
- `investor_holdings` database table
- On-chain token balances (via MCP server)
- Token sale contracts (sale status, pricing, availability)
- `RevenueDistributor` contract events (dividend history)
- Risk scores from Risk Management Agent

**Actions the agent can take:**
- Generate portfolio summaries and performance reports
- Initiate dividend claims (via Transaction Agent)
- Recommend investment opportunities
- Explain transaction history
- Generate tax-relevant summaries

**Screens replaced or reduced:**
- `/investor/portfolio-analysis` → Chat: "Analyze my portfolio"
- `/investor/market-insights` → Chat: "What are the best opportunities right now?"
- `/investor/returns` → Chat: "Show my returns this quarter"
- `/investor/dividends` → Chat: "Do I have unclaimed dividends?"
- `/investor/tax-documents` → Chat: "Generate my tax summary for 2025"

**Screens enhanced (keep UI, add chat):**
- `/investor/browse` → "Compare these two offerings" or "What matches my risk profile?"
- `/investor/myportfolio` → "Summarize my performance" or "Claim all available dividends"

---

### 5.4 Operations Agent (Chef-Facing)

**Purpose:** Serve as an AI business partner for chefs/co-owners, providing operational insights, menu optimization, and revenue forecasting. This is where the AI earns its equity in the eyes of the chef.

**Trigger conditions:**
- Chef chat query
- Daily operational data (POS data arrives)
- Performance threshold alerts (from Risk Agent)
- Vesting milestone approaching

**Capabilities:**
- Menu engineering recommendations (pricing optimization, low-margin item identification, seasonal suggestions)
- Supply chain cost analysis and vendor recommendations
- Staffing optimization suggestions (based on traffic patterns)
- Revenue forecasting (next week, next month, next quarter)
- Operational benchmark comparisons across RMINT restaurants (anonymized)
- Vesting status explanations and claim guidance
- Food cost percentage tracking and recommendations
- Customer satisfaction trend analysis (if integrated with review platforms)

**Data sources:**
- POS system APIs (Square, Toast, Clover)
- Supply chain data (vendor invoices, inventory levels)
- Staffing systems (scheduling, labor cost data)
- Restaurant financial reports (chef-submitted)
- `vesting_schedules` database table
- Cross-restaurant benchmarks (aggregated, anonymized)

**Actions the agent can take:**
- Generate operational reports and recommendations
- Recommend menu changes with projected impact
- Forecast revenue scenarios
- Initiate vesting claims (via Transaction Agent)
- Alert chef to anomalies (food cost spike, revenue dip)

**Screens replaced or reduced:**
- `/chef/performance-insights` → Chat: "How did we do this week?"
- `/chef/recommendations` → Chat: "How can I reduce food costs?"
- `/chef/claim-rmots` → Chat: "Claim my vested tokens"
- `/chef/claim-dividends` → Chat: "Claim my dividends"
- `/chef/past-reports` → Chat: "Show me last month's financial report"

**Screens enhanced:**
- `/chef/dashboard` → "What should I focus on today?" (proactive daily briefing)

---

### 5.5 Treasury / Finance Agent

**Purpose:** Manage the financial operations of the platform -- revenue distribution, NAV computation, oracle data, collateral monitoring, and treasury Safe management.

**Trigger conditions:**
- Revenue deposit event (on-chain)
- Distribution epoch trigger
- NAV update required
- Admin query about treasury or financials
- Collateral ratio change (Phase 3, RMUSD)

**Capabilities:**
- Revenue distribution calculation and preview (30/30/30/10 split)
- NAV computation per restaurant and per token
- Oracle data submission preparation and validation
- Collateral ratio monitoring for RMUSD (Phase 3)
- Liquidation risk alerts (Phase 3)
- Financial report generation for auditors
- Treasury Safe allocation recommendations
- Cross-restaurant financial aggregation

**Data sources:**
- `RevenueDistributor.sol` contract events
- `CollateralVault.sol` (Phase 3)
- `PriceOracle.sol`
- Safe SDK (Gnosis Safe balances and proposals)
- On-chain token supply and distribution data
- `transactions_log` database

**Actions the agent can take:**
- Execute revenue distributions (with admin approval)
- Submit oracle data updates
- Generate financial reports (PDF/markdown)
- Propose treasury allocation plans
- Monitor and report on all financial flows

**Screens replaced or reduced:**
- `/admin/rmusd-overview` → Chat: "RMUSD status"
- `/admin/collateral-vault` → Chat: "Collateral ratios"
- `/admin/price-oracles` → Chat: "Oracle price feeds status"
- `/admin/stability-module` → Chat: "Stability module health"
- `/auditor/financial-reports` → Chat: "Generate financial audit report"
- `/auditor/transaction-verification` → Chat: "Verify transactions for Restaurant X"
- `/auditor/audit-trail` → Chat: "Show revenue distribution audit trail"
- `/auditor/collateral-vault` → Chat: "Audit collateral vault"

---

### 5.6 Transaction Agent

**Purpose:** Convert natural language transaction intents into smart account (ERC-4337) executions with human-in-the-loop confirmation. This is the "hands" of the agent system.

**Trigger conditions:**
- Explicit user request for on-chain action
- Delegation from another agent (Portfolio Agent asks Transaction Agent to claim dividends)
- Batch operation request ("Claim all my dividends across all restaurants")

**Capabilities:**
- Natural language to blockchain transaction construction (similar to Brian AI)
- Smart account (ERC-4337) gasless transaction execution via Alchemy Account Kit
- Transaction status tracking and plain-English explanation
- Multi-step transaction orchestration (e.g., approve USDC → purchase tokens)
- Human-in-the-loop confirmation for all value-transferring operations
- Transaction simulation before execution (dry run)
- Batch transaction support

**Data sources:**
- Contract ABIs (compiled from Foundry)
- Wallet state (balances, nonces, allowances)
- Gas estimator
- Transaction receipt data

**Actions the agent can take:**
- Construct transaction calldata from natural language
- Render Transaction Confirmation Card in chat
- Submit signed transaction via smart account
- Track transaction confirmation and report status
- Explain transaction outcomes in plain English
- Retry failed transactions with user approval

**Transaction types supported:**
- Token purchase (TokenSale.purchase)
- Dividend claim (RevenueDistributor.claimDividend)
- Vesting claim (ChefVesting.claimVestedTokens)
- USDC approval (USDC.approve)
- Treasury allocation proposals (Safe.createTransaction)
- Identity registration (IdentityRegistry.registerIdentity) -- admin only
- Token transfer (RMOT.transfer) -- subject to compliance checks
- RMUSD mint/burn (Phase 3)
- Collateral deposit/withdraw (Phase 3)

**Security model:**
- All transactions require explicit user confirmation (never auto-execute)
- High-value transactions (>$10K) require additional verification
- Admin-only transactions verified against role
- Transaction simulation before submission
- All actions logged for audit trail

---

## 6. Copilot Sidebar Design

### 6.1 Framework: CopilotKit + AG-UI Protocol

The copilot sidebar is implemented using **CopilotKit** (28.7k GitHub stars, used by 10% of Fortune 500), the industry-standard React framework for building AI copilots with bidirectional UI interaction. CopilotKit connects to the Mastra agent backend via the **AG-UI (Agent-User Interaction) protocol**, an open standard adopted by Google, LangChain, AWS, and Microsoft.

CopilotKit provides:
- `<CopilotSidebar>` -- pre-built, customizable sidebar component with streaming chat
- `useCopilotReadable` -- hook for exposing screen state to the agent
- `useCopilotAction` -- hook for defining actions the agent can trigger on the UI
- `useCoAgent` -- hook for reading real-time agent state from Mastra
- Generative UI via `render` props on actions (inline React components in chat)
- Human-in-the-loop approval workflows built-in

### 6.2 Layout: Three-Column with Copilot Slot

```
┌─────────────────────────────────────────────────────────────────────┐
│  [ Sidebar Nav ]  │       Main Content Area        │  CopilotKit   │
│                   │                                 │  Sidebar      │
│  Navigation       │  Anchor Screen                  │               │
│  (existing)       │  (Dashboard, Portfolio,          │  [Suggested] │
│                   │   Browse, etc.)                  │  [Prompts]   │
│                   │                                 │               │
│                   │  ◄──── useCopilotReadable ────► │  Chat         │
│                   │  (screen state flows to agent)   │  History      │
│                   │                                 │  (streaming)  │
│                   │  ◄──── useCopilotAction ──────► │               │
│                   │  (agent triggers UI changes)     │  [GenUI      │
│                   │                                 │   Cards]      │
│                   │                                 │               │
│                   │                                 │  [Input Bar]  │
│  [256/64px]       │  [flex-1 min-w-0]               │  [~380px]     │
└─────────────────────────────────────────────────────────────────────┘
```

Key layout change from current codebase: Remove `max-w-screen-xl` center constraint from `layout-client.tsx`. Let content fill available space between nav and copilot.

### 6.3 Screen Awareness: The `useScreenCopilot` Hook

Every screen calls a standardized hook to register itself with the copilot:

```typescript
// src/hooks/useScreenCopilot.ts
export function useScreenCopilot(config: {
  screenId: string;
  screenTitle: string;
  screenDescription: string;
  data: Record<string, any>;
  actions: CopilotAction[];
  suggestedPrompts: string[];
})
```

This hook wraps `useCopilotReadable` (registers screen identity + data) and `useCopilotAction` (registers available UI actions). Every screen gets:

1. **Readable state** -- What data is the screen showing? What is empty? What tabs are active?
2. **Available actions** -- What can the agent do? Open modals, navigate, fill forms, refresh data.
3. **Suggested prompts** -- Context-aware chips shown below the chat input.

**Example -- Bank Transfer screen:**
```typescript
useScreenCopilot({
  screenId: "bank-transfer",
  screenTitle: "Bank Transfer",
  screenDescription: "Manage linked bank accounts and initiate ACH deposits",
  data: {
    linkedAccounts: accounts,
    hasLinkedAccount: accounts.length > 0,
    recentDeposits: transactions.slice(0, 5),
  },
  actions: [
    { name: "openLinkBankAccountModal", description: "Open the link bank account dialog", handler: () => setShowLinkModal(true) },
    { name: "refreshAccounts", description: "Refetch bank accounts", handler: () => queryClient.invalidateQueries({ queryKey: ['bankAccounts'] }) },
  ],
  suggestedPrompts: ["Link a bank account", "Make a deposit", "Check deposit status"],
});
```

### 6.4 Global Actions (Layout-Level)

Registered in the dashboard layout so they work on every screen:

- `navigateToScreen(screen)` -- Navigate to any screen within the user's role
- `showNotification(message, type)` -- Show a toast notification
- Global readable context: authenticated user info, wallet address, role, KYC status

### 6.5 Suggested Prompts Per Screen

CopilotSidebar supports a `suggestions` prop. Prompts change per screen + role:

| Screen | Suggested Prompts |
|--------|-------------------|
| `/investor/browse` | "Compare offerings", "Risk levels", "What matches my risk profile?" |
| `/investor/myportfolio` | "Performance summary", "Claim dividends", "Generate tax report" |
| `/investor/bank-transfer` | "Link a bank account", "Make a deposit", "Deposit status" |
| `/investor/wallet/smart-account` | "What's my balance?", "Show USDC balance", "Get testnet tokens" |
| `/admin/restaurants/:id/overview` | "Health report", "Risk score", "Revenue trend" |
| `/chef/dashboard` | "Today's focus", "Cost analysis", "Vesting status" |

### 6.6 Generative UI: Rich Components in Chat

CopilotKit actions can render React components inline in the chat via `render` props. These Generative UI components appear directly in the conversation:

- **RestaurantCard** -- restaurant name, risk score, yield, token price
- **PortfolioSummaryCard** -- total value, holdings count, pending dividends
- **TransactionPreviewCard** -- transaction confirmation with Confirm/Cancel buttons
- **ComparisonTable** -- side-by-side restaurant comparison
- **KycStatusBadge** -- current KYC status with next steps

```
┌──────────────────────────────────────┐
│  TRANSACTION PREVIEW                 │
│──────────────────────────────────────│
│  Action: Purchase RMOT-BistroNouveau │
│  Amount: 100 tokens                  │
│  Cost:   500.00 USDC                 │
│  Gas:    ~$0.01 (gasless)            │
│  Lock-up: 12 months (Reg D)         │
│──────────────────────────────────────│
│  [ Confirm & Sign ]    [ Cancel ]    │
└──────────────────────────────────────┘
```

This uses the **Static Generative UI (AG-UI)** pattern: pre-built React components rendered by frontend hooks. This is the safest and most predictable approach. Declarative UI (A2UI/Open-JSON-UI) can be adopted later for more dynamic scenarios.

### 6.7 Context-Aware Behavior Per Role

The sidebar automatically adjusts based on who is logged in:

**Investor:**
- Personality: Helpful financial advisor
- Tone: Clear, educational, non-jargon
- Default agent: Portfolio Advisory Agent
- Can access: Portfolio, Risk scores (their own), Transactions, Dividends
- Cannot access: Admin operations, compliance workflows, other investors' data

**Chef / Co-Owner:**
- Personality: AI business partner
- Tone: Actionable, data-driven, supportive
- Default agent: Operations Agent
- Can access: Own restaurant operations, vesting, dividends, performance data
- Cannot access: Other restaurants' data, admin operations, investor data

**Admin:**
- Personality: Executive assistant
- Tone: Concise, comprehensive, multi-dimensional
- Default agent: Orchestrator (routes based on query)
- Can access: All restaurants, all financials, compliance, treasury
- Cannot access: Nothing -- full access

**Compliance Officer:**
- Personality: Compliance analyst
- Tone: Precise, regulatory-aware, audit-friendly
- Default agent: Compliance Agent
- Can access: KYC data, whitelists, transaction monitoring, audit trails
- Cannot access: Treasury operations, restaurant operational data

**Auditor:**
- Personality: Financial auditor
- Tone: Thorough, evidence-based, verifiable
- Default agent: Treasury/Finance Agent
- Can access: Financial reports, transaction trails, collateral data
- Cannot access: Operational data, compliance actions

### 6.8 Sidebar State Management

The copilot sidebar maintains (via Jotai atoms + CopilotKit internals):
- **Conversation history** per user session (persisted to database for continuity)
- **Screen context** that updates automatically as the user navigates (via `useCopilotReadable`)
- **Pending transactions** queue (for confirmation cards, via `useCoAgent`)
- **Notification badges** for proactive agent alerts
- **Collapse/expand** state (CopilotSidebar handles this natively)

### 6.9 Sensitive Data Boundaries

The copilot should NEVER fill SSN, passwords, private keys, or other sensitive fields. It CAN:
- Guide users to the right form and explain what is needed
- Check KYC/verification status
- Open modals and navigate to relevant screens
- Explain rejection reasons and next steps

Define explicit allow/deny lists per `useCopilotAction`.

---

## 7. Screen Classification: Anchor vs. Agent-Driven

### 7.1 Anchor Screens (Keep & Build -- High-Quality UI)

These screens provide essential visual context that can't be replicated in chat:

| # | Screen | Role | Why It's an Anchor |
|---|--------|------|--------------------|
| 1 | Auth Login/Logout (4 roles) | All | Pure UI, security flow |
| 2 | Admin Restaurant Portfolio | Admin | Visual overview of all restaurants, search/filter |
| 3 | Admin Onboarding Wizard (3 steps) | Admin | Complex form workflow, multi-step |
| 4 | Admin Restaurant Hub Overview | Admin | Visual lifecycle status, key metrics |
| 5 | Admin Token Sales Management | Admin | Sale status dashboard, visual progress |
| 6 | Admin Treasury Safe | Admin | Multi-sig Safe visualization |
| 7 | Admin Analytics & Reports | Admin | Charts and visualizations |
| 8 | Investor Browse Opportunities | Investor | Visual card-based browsing, discovery |
| 9 | Investor My Portfolio | Investor | Portfolio overview, holdings table |
| 10 | Investor Profile/KYC | Investor | Form-based data entry |
| 11 | Investor Smart Account | Investor | Wallet visualization |
| 12 | Investor Bank Accounts | Investor | Banking integration UI |
| 13 | Chef Dashboard | Chef | Restaurant KPI overview |
| 14 | Chef Profile/KYC | Chef | Form-based data entry |
| 15 | Chef Wallet | Chef | Wallet visualization |
| 16 | Payment Flow | All | State machine orchestration |
| 17 | Transaction History | All | Sortable, filterable table |
| 18 | Campaign Pages | Public | Marketing, public-facing |

**Total anchor screens: ~25-30** (including variants per role)

### 7.2 Agent-Driven Screens (Replace with Minimal UI + Chat)

These 40+ planned screens can be handled primarily through the chat sidebar:

**Compliance Role (11 screens → 1 anchor + chat):**
- All KYC review, monitoring, whitelist, and reporting screens
- Build one simple compliance anchor dashboard showing key metrics
- Everything else happens through Compliance Agent chat

**Auditor Role (7 screens → 1 anchor + chat):**
- All financial audit, verification, and reporting screens
- Build one audit anchor dashboard showing key stats
- Reports and drill-downs happen through Treasury/Finance Agent

**Legal Role (5 screens → 1 anchor + chat):**
- Document repository, contract review, regulatory filings
- Build one document list anchor screen
- Search, review, and analysis through chat

**AI Engine Role (11 screens → Agent monitoring dashboard):**
- This IS the agent system
- Build one agent monitoring/performance anchor dashboard
- Shows agent activity logs, KPI metrics, health status

**Investor Extras (6 screens → chat):**
- Portfolio analysis, market insights, returns, dividends, tax docs, settings
- All handled by Portfolio Advisory Agent through chat

**Chef Extras (6 screens → chat):**
- Performance insights, recommendations, claim tokens, claim dividends, reports
- All handled by Operations Agent through chat

**Development savings: ~40 screens x ~3-5 days each = 120-200 days of UI development eliminated**

### 7.3 Enhanced Screens (Keep UI + Add Chat Value)

These existing built screens become significantly more useful when paired with the chat:

| Screen | Chat Enhancement |
|--------|-----------------|
| `/investor/browse` | "Compare these two" or "What matches my risk profile?" |
| `/investor/myportfolio` | "Summarize performance" or "Claim all dividends" |
| `/admin/restaurants/:id/overview` | "Health report" or "What needs attention?" |
| `/admin/restaurants/:id/analytics` | "Why did revenue drop?" or "Forecast next quarter" |
| `/admin/restaurants/:id/treasury-safe` | "Propose allocation" or "Review pending proposals" |
| `/admin/restaurants/portfolio` | "Rank by risk" or "Which restaurants are underperforming?" |
| `/chef/dashboard` | "What should I focus on today?" (daily AI briefing) |

---

## 8. Technical Implementation Architecture

### 8.1 Technology Stack

**Framework decisions finalized after evaluating PicoClaw, Claude Flow, LangGraph.js, AgentDock, Vercel AI SDK, Mastra, and CopilotKit. See research notes in `.cursor/plans/` for full evaluation.**

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Copilot Frontend** | CopilotKit (`@copilotkit/react-core`, `@copilotkit/react-ui`) | Industry-standard copilot framework (28.7k stars). Provides `useCopilotReadable`, `useCopilotAction`, `<CopilotSidebar>`, generative UI. Bidirectional screen-agent communication. |
| **Agent Backend** | Mastra (`@mastra/core`, `@mastra/mcp`) | TypeScript agent framework (21k stars) built on Vercel AI SDK. Agent primitives, MCP server integration, memory, workflow graphs. First-party CopilotKit integration. |
| **Protocol Bridge** | AG-UI (`@ag-ui/mastra`) | Open Agent-User Interaction protocol (adopted by Google, LangChain, AWS, Microsoft). Event-based bidirectional communication between CopilotKit frontend and Mastra backend. |
| **LLM** | Claude via Anthropic API (`@ai-sdk/anthropic`) | Best-in-class for structured tool use and reasoning. Mastra uses Vercel AI SDK internally for provider abstraction. |
| **Server State** | TanStack Query v5 (`@tanstack/react-query`) | Already installed. Shared cache enables copilot to invalidate/refetch data. Replaces raw `fetch()` across all screens. |
| **Table UI** | TanStack Table v8 (`@tanstack/react-table`) | Already installed. Headless table with sorting, filtering, pagination. Copilot can control filters/sorting via `useCopilotAction`. |
| **Virtualized Lists** | TanStack Virtual v3 (`@tanstack/react-virtual`) | New addition. Renders only visible items for large lists (transactions, restaurants). 60fps with thousands of rows. |
| **Client UI State** | Jotai v2 (`jotai`) | Already installed. Atomic state for copilot sidebar state, screen context, pending actions. Production-stable (v2.12.4). |
| **Form Management** | React Hook Form v7 + Zod v3 | Already installed and in use. Copilot can read form values and trigger validation via `useCopilotAction`. |
| **Smart Account** | Alchemy Account Kit (`@account-kit/react`) | Already installed. ERC-4337 gasless transaction execution. |
| **MCP Server** | Mastra MCPServer | Exposes RMINT data (on-chain + off-chain) as standardized tools. Following Securitize pattern. |
| **Database** | Neon PostgreSQL + Drizzle ORM | Already installed. Chat history, agent action logs, conversation persistence. |

**Libraries explicitly evaluated and skipped:**
- TanStack Store v0.8 (pre-1.0, not production ready -- keep Jotai)
- TanStack Router/Start (replaces Next.js, not compatible with it)
- TanStack Form (React Hook Form already in use)
- TanStack AI (alpha, CopilotKit + Mastra is more mature)
- TanStack DB (beta, TanStack Query v5 suffices)
- PicoClaw (Go-based IoT chatbot, wrong use case)
- Claude Flow (CLI dev orchestration, not web UI)

### 8.2 File Structure

```
src/
├── lib/
│   ├── mastra/
│   │   ├── index.ts                    # Mastra instance + CopilotKit registration via registerCopilotKit()
│   │   ├── agents/
│   │   │   ├── orchestrator.ts         # Intent router, agent selection
│   │   │   ├── portfolio.ts            # Portfolio advisory agent + tools
│   │   │   ├── compliance.ts           # Compliance agent definition + tools (Phase 2)
│   │   │   ├── risk.ts                 # Risk management agent + tools (Phase 3)
│   │   │   ├── operations.ts           # Restaurant operations agent + tools (Phase 2)
│   │   │   ├── treasury.ts             # Treasury/finance agent + tools (Phase 3)
│   │   │   ├── transaction.ts          # Transaction execution agent + tools (Phase 2)
│   │   │   └── types.ts               # Shared agent types
│   │   │
│   │   └── tools/
│   │       ├── restaurants.ts          # Restaurant data tools (Mastra createTool + Drizzle)
│   │       ├── portfolio.ts            # Portfolio/holdings tools (DB + Alchemy)
│   │       ├── compliance.ts           # KYC/whitelist tools
│   │       ├── treasury.ts             # Treasury/Safe tools
│   │       ├── transactions.ts         # Transaction construction tools
│   │       ├── dividends.ts            # Dividend/claim tools
│   │       └── oracle.ts              # Price oracle tools
│   │
│   └── jotai/
│       ├── atoms.ts                    # copilotSidebarOpenAtom, activeScreenAtom, screenContextAtom
│       └── provider.tsx                # Root Jotai provider
│
├── hooks/
│   ├── useScreenCopilot.ts             # Standardized per-screen copilot registration hook
│   ├── useAuth.ts                      # Authentication hook (existing)
│   └── queries/
│       ├── useBankAccounts.ts          # TanStack Query hook for bank accounts
│       ├── useBankTransactions.ts      # TanStack Query hook for bank transactions
│       ├── useTokenBalances.ts         # TanStack Query hook for on-chain balances
│       ├── useUserProfile.ts           # TanStack Query hook for user profile
│       ├── useKycStatus.ts             # TanStack Query hook for KYC status
│       ├── useLinkedWallets.ts         # TanStack Query hook for external wallets
│       ├── useRestaurantListings.ts    # TanStack Query hook for restaurant data
│       └── useInvestorPortfolio.ts     # TanStack Query hook for portfolio holdings
│
├── components/
│   ├── chat/
│   │   ├── TransactionPreviewCard.tsx  # Generative UI: transaction confirmation in chat
│   │   ├── PortfolioSummaryCard.tsx    # Generative UI: portfolio summary in chat
│   │   ├── RestaurantCard.tsx          # Generative UI: restaurant details in chat
│   │   ├── ComparisonTable.tsx         # Generative UI: side-by-side comparison
│   │   └── KycStatusBadge.tsx          # Generative UI: KYC status in chat
│   │
│   └── ui/
│       └── data-table.tsx              # Reusable DataTable<T> wrapper (TanStack Table + copilot integration)
│
├── app/
│   ├── api/
│   │   └── copilotkit/
│   │       └── route.ts               # CopilotKit API bridge to Mastra (AG-UI protocol)
│   │
│   └── (dashboard)/
│       └── investor/
│           └── layout.tsx              # CopilotKit provider + CopilotSidebar + global actions
│
└── db/
    └── schema.ts                       # + chat_conversations, chat_messages, agent_action_log tables
```

### 8.3 Agent Routing Flow (AG-UI Protocol)

```
User types in CopilotSidebar
    │
    ├── CopilotKit automatically includes:
    │     - Screen state (from all useCopilotReadable hooks)
    │     - Available actions (from all useCopilotAction hooks)
    │     - Conversation history
    │     - User context (role, wallet, current page)
    │
    ▼
AG-UI Event Stream (SSE) → POST /api/copilotkit
    │
    ├── CopilotKit runtime bridges to Mastra via registerCopilotKit()
    │
    ▼
Mastra Orchestrator Agent
    │
    ├── Classifies intent from message + screen context
    │   Possible intents:
    │     - compliance_query     → Compliance Agent
    │     - risk_query           → Risk Management Agent
    │     - portfolio_query      → Portfolio Advisory Agent
    │     - operations_query     → Operations Agent
    │     - treasury_query       → Treasury/Finance Agent
    │     - transaction_request  → Transaction Agent
    │     - general_question     → Handle directly
    │
    ▼
Selected Agent (Mastra Agent with tools)
    │
    ├── Agent has system prompt defining personality + capabilities
    ├── Agent has backend tools (Mastra createTool, DB + on-chain queries)
    ├── Agent receives screen context from CopilotKit (what user sees)
    │
    ▼
Agent calls backend tools as needed
    │
    ├── get_investor_portfolio(wallet)
    ├── get_restaurant_details(id)
    ├── get_risk_score(restaurant)
    ├── get_kyc_status(wallet)
    │
    ▼
Agent generates streaming response via AG-UI events
    │
    ├── Text tokens (streamed to CopilotSidebar)
    ├── Frontend action calls (agent calls useCopilotAction handlers)
    │   ├── navigateToScreen("browse")  → router.push()
    │   ├── openLinkBankAccountModal()  → setShowModal(true)
    │   └── refreshAccounts()           → queryClient.invalidateQueries()
    ├── Generative UI components (rendered inline in chat)
    │   └── <TransactionPreviewCard />, <RestaurantCard />, etc.
    │
    ▼
CopilotSidebar renders response + UI updates simultaneously
```

### 8.4 Database Additions for Agent System

Add to existing Drizzle schema (`src/db/schema.ts`):

```
chat_conversations:
  - id UUID PRIMARY KEY
  - user_wallet TEXT NOT NULL
  - role VARCHAR(20) NOT NULL
  - created_at TIMESTAMP DEFAULT NOW()
  - last_message_at TIMESTAMP
  - metadata JSONB (screen context, etc.)

chat_messages:
  - id UUID PRIMARY KEY
  - conversation_id UUID REFERENCES chat_conversations(id)
  - role VARCHAR(10) NOT NULL (user, assistant, system)
  - agent_type VARCHAR(30) (compliance, risk, portfolio, operations, treasury, transaction)
  - content TEXT NOT NULL
  - tool_calls JSONB (MCP tool invocations)
  - metadata JSONB (context, rendering hints)
  - created_at TIMESTAMP DEFAULT NOW()

agent_action_log:
  - id UUID PRIMARY KEY
  - agent_type VARCHAR(30) NOT NULL
  - action_type VARCHAR(50) NOT NULL
  - restaurant_id UUID (if applicable)
  - user_wallet TEXT (who triggered)
  - input_summary TEXT
  - output_summary TEXT
  - tools_used JSONB
  - success BOOLEAN
  - duration_ms INTEGER
  - created_at TIMESTAMP DEFAULT NOW()
```

---

## 9. RMINT MCP Server

### 9.1 What It Is

Following Securitize's pattern, the RMINT MCP Server is a TypeScript server that exposes RMINT platform data (both on-chain and off-chain) as standardized tools that AI agents can call. It is the "Rosetta Stone" between the LLM and the blockchain/database.

### 9.2 Tool Catalog

**Restaurant Data Tools:**
| Tool | Parameters | Returns |
|------|-----------|---------|
| `get_restaurant_list` | filters (status, chain) | Array of restaurant summaries |
| `get_restaurant_details` | restaurant_id | Full restaurant data + on-chain state |
| `get_restaurant_health_score` | restaurant_id | AI-computed health score + breakdown |

**Portfolio & Holdings Tools:**
| Tool | Parameters | Returns |
|------|-----------|---------|
| `get_investor_portfolio` | wallet_address | Holdings across all restaurants |
| `get_token_balance` | wallet, token_address | On-chain token balance |
| `get_unclaimed_dividends` | wallet_address | Unclaimed amounts per restaurant |
| `get_vesting_schedule` | wallet, restaurant_id | Vesting details + claimable amount |

**Token Sale Tools:**
| Tool | Parameters | Returns |
|------|-----------|---------|
| `get_token_sale_status` | sale_address | Sale progress, remaining, investors |
| `get_sale_investors` | sale_address | List of participating investors |

**Compliance Tools:**
| Tool | Parameters | Returns |
|------|-----------|---------|
| `get_kyc_status` | wallet_address | KYC verification status + details |
| `get_compliance_status` | wallet, action | Transfer eligibility check |
| `get_pending_kyc_reviews` | filters | Pending KYC submissions queue |
| `get_whitelist_status` | wallet, token | Whitelist membership |

**Treasury Tools:**
| Tool | Parameters | Returns |
|------|-----------|---------|
| `get_treasury_balance` | safe_address | Safe balances and token holdings |
| `get_revenue_distribution` | restaurant, epoch | Distribution breakdown |
| `get_pending_safe_proposals` | safe_address | Pending multi-sig transactions |

**Oracle Tools:**
| Tool | Parameters | Returns |
|------|-----------|---------|
| `get_oracle_price` | token_address | Latest oracle price + staleness |
| `get_nav` | restaurant_id | Net Asset Value computation |

**Transaction Tools:**
| Tool | Parameters | Returns |
|------|-----------|---------|
| `build_transaction` | type, params | Constructed calldata + gas estimate |
| `simulate_transaction` | calldata, from | Simulation result (success/revert) |
| `get_transaction_status` | tx_hash | Confirmation status + receipt |

### 9.3 Security Model

- **Read tools**: Available to all authenticated agents, scoped by user's role and permissions
- **Write tools** (build_transaction, etc.): Require explicit user confirmation before execution
- **Admin-only tools**: Restricted to admin role (deploy contracts, register identities, etc.)
- **Rate limiting**: Per-user, per-agent rate limits to prevent abuse
- **Audit logging**: Every tool invocation logged to `agent_action_log` table

---

## 10. Strategic Utility & Differentiation

### 10.1 Competitive Positioning

| Platform | AI Approach | RMINT Advantage |
|----------|-------------|-----------------|
| Securitize | MCP server for reading data | RMINT agents also EXECUTE transactions and actively manage risk |
| Plume/0G | Generic RWA agents for any asset | RMINT agents are domain-specific to restaurant RWAs, deeply integrated |
| Ondo Finance | Pure tokenized treasuries, no AI | RMINT has AI as a first-class equity participant with skin in the game |
| Centrifuge | Institutional RWA infrastructure, no AI | RMINT brings AI-driven operational optimization to the asset level |
| Brian AI | Generic DeFi transaction agent | RMINT agents understand restaurant business context, compliance, risk |
| Traditional RWA | Static dashboards, manual processes | RMINT provides proactive, conversational, automated workflows |

### 10.2 Quantifiable Benefits

**Development velocity:**
- ~40 planned screens eliminated or reduced to minimal data views
- Estimated savings: 120-200 dev-days (8-12 weeks)
- New capabilities ship as agent tools, not new screens

**Compliance efficiency:**
- AI pre-screening of KYC reduces manual review time by 60-80%
- Automated suspicious activity monitoring runs 24/7
- Compliance reports generated on demand, not manually compiled

**Risk management quality:**
- Proactive alerts instead of reactive dashboards
- Portfolio-level risk aggregation that no manual process can replicate
- Continuous monitoring vs. periodic human review

**User engagement:**
- Chat interface has 3-5x higher engagement than static dashboards (industry benchmark)
- Reduced time-to-action for common tasks (dividends, claims, portfolio review)
- Lower learning curve -- users ask questions instead of learning navigation

**Investor experience:**
- "Personal financial advisor" feel vs. "self-service portal"
- Natural language transactions reduce friction
- Proactive notifications about portfolio events

**Chef experience:**
- AI business partner that provides daily actionable insights
- Justifies the 30% equity stake with tangible operational value
- Revenue optimization that directly benefits the chef (and all stakeholders)

---

## 11. The 30% AI Equity Stake -- Making It Real

### 11.1 Current State (Abstract)

In `aistudio.md` v0.6, the 30% AI Engine equity stake is described as compensation for "AI-driven operational optimization and financial risk management." But without a concrete implementation, this is an abstract promise.

### 11.2 With Multi-Agent Architecture (Tangible)

Each agent's contributions become measurable and transparent:

| Agent | Value Created | Measurement |
|-------|--------------|-------------|
| Risk Management | Prevents losses, maintains debt coverage | Number of early warnings issued, risk events avoided |
| Operations | Optimizes restaurant revenue and costs | Revenue lift attributed to recommendations, cost reduction % |
| Compliance | Prevents regulatory violations | KYC processing time, compliance incidents avoided |
| Portfolio Advisory | Increases investor satisfaction and retention | Investor engagement metrics, AUM retention rate |
| Treasury | Ensures accurate, timely distributions | Distribution accuracy, timeliness, NAV computation quality |
| Transaction | Reduces friction in all on-chain operations | Transaction success rate, user completion rate |

### 11.3 AI Performance Dashboard

Build a dedicated **AI Performance Dashboard** (one of the anchor screens) that surfaces:

- Agent activity metrics (queries handled, tools invoked, transactions facilitated)
- KPI scorecards per agent (tied to the performance-based vesting suggested in aistudio.md)
- Risk events detected and mitigated
- Revenue impact attributed to AI recommendations
- Compliance actions automated
- User satisfaction metrics (chat feedback)

This dashboard is what investors, admins, and auditors use to verify that the 30% equity stake is justified.

---

## 12. Phased Implementation

Aligned with the 4-phase launch plan in `LAUNCH_PLAN.md`:

### Phase 1 (Weeks 1-4): Copilot Foundation + Investor Agent

**Phase 1A: Infrastructure (Week 1-2)**

- Install CopilotKit (`@copilotkit/react-core`, `@copilotkit/react-ui`), Mastra (`@mastra/core`, `@mastra/mcp`), AG-UI bridge (`@ag-ui/mastra`), Anthropic provider (`@ai-sdk/anthropic`), TanStack Virtual (`@tanstack/react-virtual`)
- Create Mastra instance with CopilotKit registration (`src/lib/mastra/index.ts`)
- Create `/api/copilotkit/route.ts` API bridge
- Modify `layout-client.tsx` for three-column layout (remove `max-w-screen-xl` constraint)
- Add `CopilotKit` provider + `CopilotSidebar` to investor layout
- Register global actions in layout: `navigateToScreen`, `showNotification`
- Register global readable context: user info, wallet, role, KYC status
- Add `chat_conversations`, `chat_messages`, `agent_action_log` tables to Drizzle schema
- Populate Jotai atoms: `copilotSidebarOpenAtom`, `activeScreenAtom`, `screenContextAtom`

**Phase 1B: Data Layer Migration (Week 2-3)**

- Create TanStack Query hooks in `src/hooks/queries/`:
  - `useBankAccounts()`, `useBankTransactions()` (replaces 4x raw fetch)
  - `useTokenBalances()` (replaces 1x raw fetch)
  - `useUserProfile()` (replaces 2x raw fetch)
  - `useKycStatus()` (replaces service calls)
  - `useLinkedWallets()` (replaces 3x raw fetch)
  - `useRestaurantListings()` (replaces hardcoded data)
  - `useInvestorPortfolio()` (replaces hardcoded data)
- Migrate all 6 investor screens from raw `fetch()` to query hooks
- Create reusable `DataTable<T>` component wrapping TanStack Table

**Phase 1C: Screen-Aware Copilot (Week 3-4)**

- Create `useScreenCopilot` hook (`src/hooks/useScreenCopilot.ts`)
- Add `useScreenCopilot` to all 8 existing investor screens:
  - Bank Transfer: readable (accounts, deposits), actions (openLinkModal, refreshAccounts)
  - My Portfolio: readable (holdings, value, tabs), actions (switchTab, claimDividends)
  - Browse Opportunities: readable (offerings, filters), actions (viewOffering, compare, invest)
  - Smart Account: readable (address, balances), actions (copyAddress, refreshBalances)
  - Profile Details: readable (name, email, KYC status), actions (startEdit, saveProfile)
  - KYC Verification: readable (status, documents), actions (checkStatus, startSubmission)
  - Signing Device: readable (MFA factors), actions (addPasskey, setupAuthenticator)
  - Personal Wallet: readable (linked wallets), actions (openLinkDialog, unlinkWallet)
- Deploy **Portfolio Advisory Agent** (Mastra agent with backend tools)
  - Tools: `get_restaurant_list`, `get_restaurant_details`, `get_investor_portfolio`, `get_token_balance`, `get_unclaimed_dividends`
  - System prompt: RMINT investor context, restaurant RWA tokens, dividends
  - Model: Claude 3.5 Sonnet via `@ai-sdk/anthropic`

**Deliverable:** CopilotSidebar visible on all investor screens. Agent can read screen state, navigate between screens, open modals, refresh data. Investor can ask questions and the agent responds with context from the current screen.

### Phase 2 (Weeks 5-8): Core Agents + Transactions + Generative UI

- Deploy **Compliance Agent** with KYC pre-screening tools
- Deploy **Transaction Agent** with smart account execution
  - Build `TransactionPreviewCard.tsx` generative UI component
  - Integrate with Alchemy Account Kit for signing via `useCopilotAction`
  - Support: token purchase, dividend claim, vesting claim
- Deploy **Operations Agent** (basic, chef-facing)
  - Add CopilotKit provider + `CopilotSidebar` to chef layout
  - Wire `useScreenCopilot` to chef screens
- Build generative UI components: `RestaurantCard`, `PortfolioSummaryCard`, `ComparisonTable`
- Create 8 agent-driven minimal pages for missing investor sidebar routes:
  - `/investor/returns`, `/investor/dividends`, `/investor/transactions`
  - `/investor/tax-documents`, `/investor/market-insights`, `/investor/portfolio-analysis`
  - `/investor/settings`, `/investor/dashboard`
- Expand Mastra backend tools:
  - `get_kyc_status`, `get_compliance_status`, `get_pending_kyc_reviews`
  - `build_transaction`, `simulate_transaction`, `get_transaction_status`
  - `get_vesting_schedule`, `get_unclaimed_dividends`
- Add context-aware suggested prompts per screen
- Split `BankAccountsForm.tsx` monolith into sub-components with lifted dialog state
- Apply TanStack Virtual to transaction history and chat message list

**Deliverable:** Users can execute transactions through chat with inline confirmation cards. Compliance officer can review KYC through chat. All investor sidebar routes are functional (anchor + agent-driven).

### Phase 3 (Weeks 9-12): Advanced Agents + Intelligence

- Deploy **Risk Management Agent** with full health monitoring
  - POS system integration (Square/Toast APIs)
  - Financial health scoring algorithm
  - Early warning threshold configuration
  - Portfolio-level risk aggregation
- Deploy **Treasury/Finance Agent**
  - Revenue distribution preview and execution
  - NAV computation
  - Oracle data preparation
  - Collateral monitoring (RMUSD)
- Build agent-to-agent communication (Mastra workflow graphs)
  - Risk Agent → Operations Agent (push risk alerts to chef)
  - Portfolio Agent → Transaction Agent (delegate execution)
  - Compliance Agent → Transaction Agent (block non-compliant transfers)
- Add CopilotKit to admin layout with `useScreenCopilot` on admin screens
- Add RMUSD-specific capabilities to Treasury Agent
- Build AI Performance Dashboard (anchor screen)
- Implement conversation persistence (chat history across sessions via Mastra memory)

**Deliverable:** Full agent ecosystem operational. Risk monitoring active. Revenue distributions automatable. AI performance measurable.

### Phase 4 (Weeks 13-16): Production Hardening

- Agent guardrails and safety policies
  - Newton Protocol-style compliance constraints
  - Transaction value limits per agent
  - Human approval requirements for sensitive actions (CopilotKit human-in-the-loop)
  - Role-based access control for agent tools
- Agent audit logging for regulatory compliance
  - Every tool invocation logged to `agent_action_log` with timestamp, parameters, results
  - Audit export for SEC/regulatory review
- Performance optimization
  - Agent response caching for common queries
  - Rate limiting per user and per agent
  - Context window optimization (conversation summarization via Mastra memory)
- Agent monitoring and alerting
  - Agent error rate tracking (Mastra observability + OpenTelemetry)
  - Response latency monitoring
  - Tool failure alerts
- Security review of agent capabilities
  - Penetration testing of `/api/copilotkit` endpoint
  - Tool access audit
  - Smart account interaction security review
  - Sensitive data boundary enforcement (SSN, passwords, private keys)

**Deliverable:** Production-ready agent system with full audit trail, safety guardrails, and monitoring.

---

## 13. Agent Interaction Examples

### 13.1 Investor: "What should I invest in?"

```
User: What investment opportunities match my risk profile?

Portfolio Agent: Based on your current portfolio (3 restaurant tokens, moderate
risk profile), here are my top recommendations:

1. **Trattoria Roma** -- Risk Score: B+ (Moderate)
   - Token Sale: 45% filled, closing in 12 days
   - Projected annual dividend yield: 8.2%
   - Your exposure to Italian cuisine: Low (good for diversification)

2. **Seoul Kitchen** -- Risk Score: A- (Low-Moderate)
   - Token Sale: 72% filled, closing in 5 days
   - Projected annual dividend yield: 6.8%
   - Strong repeat customer metrics

Would you like me to compare these in detail, or proceed to invest in one?

User: Invest $2,000 in Trattoria Roma

Portfolio Agent → Transaction Agent:

┌──────────────────────────────────────┐
│  TRANSACTION PREVIEW                 │
│──────────────────────────────────────│
│  Action: Purchase RMOT-TrattoriaRoma │
│  Amount: 400 tokens @ $5.00/token    │
│  Cost:   2,000.00 USDC              │
│  Gas:    ~$0.01 (gasless)            │
│  Lock-up: 12 months (Reg D)         │
│──────────────────────────────────────│
│  [ Confirm & Sign ]    [ Cancel ]    │
└──────────────────────────────────────┘
```

### 13.2 Chef: "How can I cut costs?"

```
User: My food costs are higher than usual this month. What's going on?

Operations Agent: I've analyzed your POS data for the past 30 days.
Your food cost percentage is 34.2%, up from your 3-month average of 29.8%.

Top contributors to the increase:

| Item Category | Cost Increase | Primary Driver |
|--------------|---------------|----------------|
| Seafood      | +$2,400       | Supplier price hike (salmon +18%) |
| Produce      | +$800         | Seasonal pricing (tomatoes) |
| Dairy        | +$350         | Increased waste (22% spoilage rate) |

My recommendations:
1. **Switch salmon supplier** -- AlternateSeafood Co. is currently $2.40/lb cheaper
   with comparable quality ratings across 3 RMINT restaurants
2. **Reduce tomato-heavy specials** until seasonal pricing normalizes (est. 3 weeks)
3. **Review dairy ordering cadence** -- your spoilage rate suggests over-ordering.
   Reducing order frequency from 3x/week to 2x/week could save ~$280/month.

Estimated monthly savings if all implemented: **$3,100-3,800**

Want me to generate a detailed report you can share with your team?
```

### 13.3 Compliance Officer: "Pending reviews"

```
User: Show me pending KYC reviews

Compliance Agent: You have 7 pending KYC submissions:

| # | Wallet | Submitted | Type | Status | Flags |
|---|--------|-----------|------|--------|-------|
| 1 | 0xA3f...82d | 2h ago | Individual | Pre-approved | None |
| 2 | 0xB7c...41e | 3h ago | Individual | Pre-approved | None |
| 3 | 0xC2d...99a | 5h ago | Individual | Needs Review | Address mismatch |
| 4 | 0xD8e...12b | 8h ago | Entity | Needs Review | Complex structure |
| 5 | 0xE1f...55c | 12h ago | Individual | Pre-approved | None |
| 6 | 0xF4a...73d | 1d ago | Individual | Flagged | PEP match |
| 7 | 0xG9b...28e | 1d ago | Individual | Pre-approved | None |

4 submissions are pre-approved (clean documents, no flags).
3 need manual review. #6 has a potential PEP (Politically Exposed Person) match.

Would you like to:
- Batch-approve the 4 pre-approved submissions?
- Review #3 (address mismatch) in detail?
- Review #6 (PEP match) in detail?
```

### 13.4 Admin: "Revenue distribution"

```
User: Preview revenue distribution for Pasta Palace this month

Treasury Agent: Here's the distribution preview for Pasta Palace NYC:

Gross Revenue (January 2026): $148,500
Operating Expenses: -$98,200
Net Distributable Revenue: $50,300

Distribution (30/30/30/10 split):
| Recipient | Share | Amount | Status |
|-----------|-------|--------|--------|
| Investors (42 holders) | 30% | $15,090 | Ready to distribute |
| Chef (Marco Rossi) | 30% | $15,090 | Ready to distribute |
| AI Engine (RMINT) | 30% | $15,090 | Ready to distribute |
| Performance Pool | 10% | $5,030 | Held in treasury |

Top 5 investor distributions:
| Investor | Tokens | Share | Payout |
|----------|--------|-------|--------|
| 0xA3f...82d | 2,500 | 8.33% | $1,257.42 |
| 0xB7c...41e | 2,000 | 6.67% | $1,006.00 |
| ... | ... | ... | ... |

Would you like me to execute this distribution? (Requires multi-sig approval)
```

---

## 14. Decisions Made & Remaining Open Questions

### Resolved Decisions (v2.0)

| # | Question | Decision |
|---|----------|----------|
| 1 | LLM provider | **Claude (Anthropic API)** via `@ai-sdk/anthropic`. Mastra allows swapping providers per agent if needed later. |
| 2 | Agent framework | **CopilotKit (frontend) + Mastra (backend)** connected via AG-UI protocol. Evaluated and rejected: PicoClaw, Claude Flow, raw Vercel AI SDK, LangGraph.js, AgentDock. |
| 3 | Agent-to-agent protocol | **Mastra workflow graphs** with deterministic pipelines. Direct function calls within Mastra, not a message queue. |
| 4 | State management | **Jotai v2** for client UI state. TanStack Store (v0.8) evaluated and skipped (pre-1.0). |
| 5 | Server state / data fetching | **TanStack Query v5** (already installed, needs activation). All screens migrate from raw `fetch()`. |
| 6 | Table UI | **TanStack Table v8** (already installed). Expand usage + build reusable `DataTable<T>` component. |
| 7 | Form management | **React Hook Form v7 + Zod v3** (already installed). TanStack Form evaluated and skipped (no migration value). |
| 8 | Sidebar implementation | **CopilotKit `<CopilotSidebar>`**, not custom-built. Handles streaming, suggestions, generative UI natively. |
| 9 | Screen-agent communication | **`useCopilotReadable`** (screen → agent) + **`useCopilotAction`** (agent → screen). Standardized via `useScreenCopilot` hook. |
| 10 | Generative UI pattern | **Static Generative UI (AG-UI)** -- pre-built React components with `render` props. Declarative UI (A2UI) deferred to later. |
| 11 | Chat API endpoint | **`/api/copilotkit/route.ts`** bridging CopilotKit to Mastra via `registerCopilotKit()`. |
| 12 | Large list rendering | **TanStack Virtual v3** for transaction history, chat messages, restaurant browse. |

### Remaining Open Questions

#### UX
1. **Sidebar default state**: Open or collapsed on first visit per role?
2. **Proactive notifications**: Should agents push alerts to the sidebar, or only respond to queries?
3. **Voice input**: Include in Phase 1 or defer to later?
4. **Mobile**: How does the sidebar work on mobile? Bottom sheet? Separate tab? CopilotKit supports mobile -- which pattern?

#### Security
5. **Transaction limits**: What dollar threshold requires additional verification beyond chat confirmation?
6. **Agent capabilities per role**: Detailed access control matrix to be defined per agent.
7. **Compliance agent autonomy**: Can it auto-approve pre-screened KYC, or always require human?
8. **Sensitive field boundaries**: Finalize the allow/deny list of form fields the copilot can vs. cannot fill.

#### Data
9. **POS integration timeline**: Which POS systems first? Square vs. Toast vs. Clover?
10. **Risk scoring algorithm**: Weights and factors to be defined with domain experts.
11. **Agent performance KPIs**: Specific metrics for measuring AI equity justification.
12. **Agent memory scope**: Per-conversation only, or should Mastra memory enable cross-session context?

#### Business
13. **AI equity performance link**: Should a portion of the 30% vest based on measurable agent KPIs?
14. **Agent capabilities disclosure**: How to communicate agent capabilities to investors and regulators?
15. **Liability**: Who is responsible when an agent provides incorrect advice or executes a wrong transaction?

---

*This document will be fine-tuned iteratively as each anchor screen is built and each agent is implemented. The agent capabilities will expand organically based on real user needs discovered during development.*
