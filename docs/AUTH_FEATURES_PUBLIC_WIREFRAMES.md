# RMINT Auth, Payment Flow, Features & Public Screens -- Wireframes & Figma Make Prompts

> **Screens covered**: 8 auth screens, 9 payment flow steps, 2 feature screens, 3 public campaign screens.
> **Auth layout**: Centered card on full-screen background (no sidebar).
> **Payment layout**: Centered card (max-w-550px) within features layout.
> **Public layout**: Full-width campaign layout (no sidebar, no auth).

---

## Part 1: Authentication Screens

Auth screens render inside a special layout (`src/app/auth/layout.tsx`) that centers content on a full-screen background with no sidebar.

```
AUTH LAYOUT SHELL
┌──────────────────────────────────────────────┐
│                                              │
│        bg-background, min-h-screen           │
│        flex items-center justify-center      │
│                                              │
│           ┌──────────────────┐               │
│           │  max-w-md (448px)│               │
│           │  Auth Card       │               │
│           │                  │               │
│           └──────────────────┘               │
│                                              │
└──────────────────────────────────────────────┘
```

---

### Screen 1: Investor Login

**Route**: `/auth/investor/login`

```
┌──────────────────────────────────────────┐
│              max-w: 448px                │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ LOGIN CARD                         │  │
│  │                                    │  │
│  │           RMINT                    │  │
│  │     (text-3xl, bold, primary)      │  │
│  │                                    │  │
│  │  Restaurant Portfolio              │  │
│  │  (text-2xl, bold)                  │  │
│  │                                    │  │
│  │  ┌──────────────────────────────┐  │  │
│  │  │ ALCHEMY AUTH CARD            │  │  │
│  │  │ (Email input + magic link    │  │  │
│  │  │  or passkey authentication)  │  │  │
│  │  └──────────────────────────────┘  │  │
│  │                                    │  │
│  │  [🚪 Logout]  ◄─ outline, full-w  │  │
│  └────────────────────────────────────┘  │
│                                          │
└──────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a centered login page at 448px max-width on a full-screen background. Card with: centered "RMINT" in 3xl bold primary color, "Restaurant Portfolio" as 2xl bold heading, an authentication widget area (email input + "Sign in" button representing Alchemy Account Kit), and a full-width outline "Logout" button with logout icon at bottom. Card has subtle border and shadow. Plus Jakarta Sans, fintech theme.

---

### Screen 2: Admin Login

**Route**: `/auth/admin/login`

Same layout as Investor Login, with heading changed to "Admin Login". Sets role cookie to "Admin".

### Figma Make Prompt

> Same as Investor Login above. Change heading to "Admin Login".

---

### Screen 3: Chef Login

**Route**: `/auth/chef/login`

Same layout as Investor Login, with heading changed to "Chef Login". Sets role cookie to "chef".

### Figma Make Prompt

> Same as Investor Login above. Change heading to "Chef Login".

---

### Screen 4: Investor Logout

**Route**: `/auth/investor/logout`

```
┌──────────────────────────────────────────┐
│              max-w: 448px                │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ LOGOUT CARD                        │  │
│  │                                    │  │
│  │           RMINT                    │  │
│  │     (text-3xl, bold, primary)      │  │
│  │                                    │  │
│  │         Logout                     │  │
│  │     (text-2xl, bold, center)       │  │
│  │                                    │  │
│  │  Are you sure you want to log out? │  │
│  │  (text-muted-foreground, center)   │  │
│  │                                    │  │
│  │  [🚪 Logout]  ◄─ destructive,     │  │
│  │                   full-width       │  │
│  │                                    │  │
│  │  [  Cancel  ]  ◄─ outline,         │  │
│  │                   full-width       │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ── OR if loading: ──                    │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │         (spinner)                  │  │
│  │       Logging out...               │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ── OR if error: ──                      │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ ⚠ Error during logout.            │  │
│  │   Please try again.               │  │
│  │   (red-50 bg, red-200 border)     │  │
│  └────────────────────────────────────┘  │
│                                          │
└──────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a logout confirmation page at 448px max-width. Card with: "RMINT" branding, "Logout" heading, "Are you sure you want to log out?" confirmation text, a full-width destructive (red) "Logout" button with logout icon, and a full-width outline "Cancel" button below. Show 3 states: default confirmation, loading (spinner + "Logging out..."), and error (red alert "Error during logout. Please try again.").

---

### Screen 5: Admin Logout / Screen 6: Chef Logout

**Routes**: `/auth/admin/logout`, `/auth/chef/logout`

Identical layout to Investor Logout. Only the redirect-on-success URL differs.

---

### Screen 7: Godmode Login (Multi-Stage)

**Route**: `/auth/godmode/login`
**Theme**: Dark/black with red accent (bg-black/95, text-red-500)

```
┌──────────────────────────────────────────────┐
│     bg-black/95, full screen                 │
│                                              │
│  ┌──────────────────────────────────────┐    │
│  │ GODMODE CARD (bg-zinc-900,           │    │
│  │               border-red-800/30)     │    │
│  │                                      │    │
│  │      RMINT  (red-500)                │    │
│  │      🛡️ ShieldOff icon (red-500)     │    │
│  │      GODMODE  (red-500, 2xl bold)    │    │
│  │                                      │    │
│  │  ── STAGE 1: Initial ──              │    │
│  │  ┌────────────────────────────────┐  │    │
│  │  │ ALCHEMY AUTH CARD              │  │    │
│  │  │ (wallet authentication)        │  │    │
│  │  └────────────────────────────────┘  │    │
│  │                                      │    │
│  │  ── STAGE 2: Credentials ──         │    │
│  │  🛡️ Shield icon (red, 64px)         │    │
│  │  GODMODE ACCESS                     │    │
│  │  Please verify your credentials     │    │
│  │                                      │    │
│  │  Username *                          │    │
│  │  [____________] (bg-zinc-800)        │    │
│  │  Password *                          │    │
│  │  [____________] (bg-zinc-800)        │    │
│  │  [  Continue  ] (bg-red-900)         │    │
│  │                                      │    │
│  │  ── STAGE 3: 2FA ──                 │    │
│  │  🛡️ Shield icon (red, 64px)         │    │
│  │  Two-Factor Authentication          │    │
│  │  Enter the 6-digit code...          │    │
│  │                                      │    │
│  │  Verification Code *                 │    │
│  │  [_ _ _ _ _ _] (centered, lg,       │    │
│  │                 tracking-widest)     │    │
│  │  [  Authenticate  ] (bg-red-900)    │    │
│  │  [Back to credentials] (link)       │    │
│  │                                      │    │
│  │  ────────────────────────────────   │    │
│  │  UNAUTHORIZED ACCESS STRICTLY        │    │
│  │  PROHIBITED                          │    │
│  │  All actions are logged & audited    │    │
│  └──────────────────────────────────────┘    │
│                                              │
└──────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a 3-stage "Godmode" super-admin login page with a dark hacker/security theme. Full black background (bg-black/95). Centered card at 448px max-width with zinc-900 background and red-800 border.
>
> **Stage 1 -- Initial**: "RMINT" in red-500, ShieldOff icon in red, "GODMODE" heading in red-500 2xl bold, Alchemy Auth widget area. Footer: red divider + "UNAUTHORIZED ACCESS STRICTLY PROHIBITED" + "All actions logged and audited" in dim red text.
>
> **Stage 2 -- Credentials**: Large Shield icon (64px, red-500), "GODMODE ACCESS" heading, "Please verify your credentials" subtitle in zinc-400. Username input and Password input on zinc-800 backgrounds, "Continue" button in red-900. Footer: "All access attempts are logged and monitored" in dim red.
>
> **Stage 3 -- 2FA**: Large Shield icon, "Two-Factor Authentication" heading, "Enter the 6-digit code from your authenticator app" instruction. Large centered verification code input (tracking-widest, letter-spaced). "Authenticate" button in red-900 (disabled until 6 digits). "Back to credentials" link button. Footer: "This elevated access request has been logged."
>
> Also show a loading state: spinner with "Establishing secure connection..." text.
>
> Style: Dark security theme, zinc-900 card, red-500 accent, monospace security text, Plus Jakarta Sans for headings.

---

### Screen 8: Godmode Logout (Multi-Stage Security Protocol)

**Route**: `/auth/godmode/logout`

```
┌──────────────────────────────────────────────┐
│     full screen centered                     │
│                                              │
│  ┌──────────────────────────────────────┐    │
│  │ CARD (bg-zinc-900, border-red-800)   │    │
│  │                                      │    │
│  │      RMINT 🔒 (red-500)             │    │
│  │                                      │    │
│  │  ── STAGE: Initializing ──           │    │
│  │  🔒 (animate-pulse)                  │    │
│  │  INITIALIZING SECURITY PROTOCOL      │    │
│  │  Beginning secure termination...     │    │
│  │  [████░░░░░░░░░░░░░░░░] 10%         │    │
│  │                                      │    │
│  │  ── STAGE: Wiping Session ──         │    │
│  │  ⟳ (animate-spin)                   │    │
│  │  WIPING SESSION DATA                 │    │
│  │  Destroying auth tokens...           │    │
│  │  [████████░░░░░░░░░░░░] 40%         │    │
│  │  > revoking_privileges...            │    │
│  │  > wiping_local_storage...           │    │
│  │  > clearing_cookies...               │    │
│  │                                      │    │
│  │  ── STAGE: Revoking Access ──        │    │
│  │  🛡️❌                                │    │
│  │  REVOKING PRIVILEGED ACCESS          │    │
│  │  Terminating all godmode tokens...   │    │
│  │  [█████████████░░░░░░░] 65%         │    │
│  │  ⚠ All permission tokens invalidated │    │
│  │                                      │    │
│  │  ── STAGE: Securing System ──        │    │
│  │  🛡️                                  │    │
│  │  SECURING SYSTEM                     │    │
│  │  Final security checks...            │    │
│  │  [██████████████████░░] 90%         │    │
│  │  > logging_activity...               │    │
│  │  > updating_access_logs...           │    │
│  │  > finalizing_security_measures...   │    │
│  │                                      │    │
│  │  ── STAGE: Completed ──              │    │
│  │  ✅ (green-400)                      │    │
│  │  GODMODE SECURED                     │    │
│  │  Securely logged out of godmode.     │    │
│  │  ⚠ Session logged & actions recorded │    │
│  │  Redirecting in {8} seconds...       │    │
│  │  [Return to Godmode Authentication]  │    │
│  └──────────────────────────────────────┘    │
│                                              │
└──────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a multi-stage "Godmode Logout" security protocol page. Same dark theme as Godmode Login (zinc-900 card, red-800 border). "RMINT" + Lock icon branding at top.
>
> Show 5 sequential stages (design all as separate frames or as a single animated flow):
>
> **Stage 1 -- Initializing**: Pulsing Lock icon, "INITIALIZING SECURITY PROTOCOL" heading, description, progress bar at 10%.
>
> **Stage 2 -- Wiping Session**: Spinning Loader icon, "WIPING SESSION DATA", "Destroying authentication tokens...", progress at 40%, terminal-style status lines (revoking_privileges, wiping_local_storage, clearing_cookies) in monospace green-on-dark.
>
> **Stage 3 -- Revoking Access**: ShieldOff icon, "REVOKING PRIVILEGED ACCESS", progress at 65%, alert box "All elevated permission tokens have been invalidated."
>
> **Stage 4 -- Securing System**: Shield icon, "SECURING SYSTEM", "Final security checks...", progress at 90%, terminal status lines.
>
> **Stage 5 -- Completed**: Green CheckCircle icon, "GODMODE SECURED", "You have been securely logged out", alert "Session logged and all actions recorded", countdown "Redirecting in 8 seconds...", "Return to Godmode Authentication" button.
>
> Style: Dark security theme with progress bars, terminal-style monospace status text, animated icons, zinc-900/red-500 palette.

---

## Part 2: Payment Flow (9 Steps)

All payment steps render inside a centered card at 550px max-width on a background page.

```
PAYMENT SHELL
┌──────────────────────────────────────────────┐
│   bg-background, min-h-screen                │
│   flex items-start justify-center py-48      │
│                                              │
│      ┌──────────────────────────┐            │
│      │ max-w: 550px             │            │
│      │ bg-card, rounded-lg,     │            │
│      │ shadow-md, p-24          │            │
│      │                          │            │
│      │ Payment  ◄─ h1, 2xl bold │            │
│      │                          │            │
│      │ (step content here)      │            │
│      │                          │            │
│      └──────────────────────────┘            │
│                                              │
└──────────────────────────────────────────────┘
```

---

### Step 1: Enter Amount (PaymentForm)

```
PAYMENT CARD CONTENT
┌─────────────────────────────────────────┐
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ CARD: Payment Amount               │  │
│  │                                    │  │
│  │  Amount (USD)                      │  │
│  │  [$ _________]  e.g., 50.00       │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ CARD: Select Payment Method        │  │
│  │                                    │  │
│  │  ○ 🏦 Bank Account                │  │
│  │  ┌──────────────────────────────┐  │  │
│  │  │ Select Bank Account          │  │  │
│  │  │ ○ Chase ****7892 Checking    │  │  │
│  │  │ ○ Wells ****3456 Savings     │  │  │
│  │  │ [+ Add another bank account] │  │  │
│  │  └──────────────────────────────┘  │  │
│  │                                    │  │
│  │  ○ ₿ Cryptocurrency               │  │
│  │  ┌──────────────────────────────┐  │  │
│  │  │ Select Wallet Provider       │  │  │
│  │  │ ○ MetaMask                   │  │  │
│  │  │ ○ WalletConnect              │  │  │
│  │  │ [+ Add New Wallet]           │  │  │
│  │  │                              │  │  │
│  │  │ ── or if connected: ──      │  │  │
│  │  │ ✅ Connected to MetaMask     │  │  │
│  │  │    0xAbc...def [Disconnect]  │  │  │
│  │  │                              │  │  │
│  │  │ Select Token to Pay With     │  │  │
│  │  │ ○ 🪙 ETH (1.5 ETH)         │  │  │
│  │  │ ○ 🪙 USDC (500 USDC)       │  │  │
│  │  └──────────────────────────────┘  │  │
│  │                                    │  │
│  │  ○ 💲 Stablecoin                  │  │
│  │                                    │  │
│  └────────────────────────────────────┘  │
│                                          │
│  [============ Continue ============]    │
│  (primary, full-width, disabled until    │
│   amount + method selected)              │
│                                          │
└─────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a payment form at 550px wide inside a card. Two sub-cards: "Payment Amount" with a USD amount input (number, step 0.01), and "Select Payment Method" with 3 radio group options in expandable cards:
>
> **Bank Account** (building icon): When selected, expands to show bank account radio list (bank name + masked account + type), plus "Add another bank account" outline button.
>
> **Cryptocurrency** (bitcoin icon): When selected, expands to show wallet provider radio list (MetaMask, WalletConnect) with "Add New Wallet" button. If connected: green connected status with address and "Disconnect" button, then token selection radio list (token icon + name + symbol + balance).
>
> **Stablecoin** (dollar-circle icon): Simple radio option.
>
> Full-width "Continue" primary button at bottom. Each radio option card gets a primary border + ring when selected.

---

### Step 2: Bank Details

```
┌─────────────────────────────────────────┐
│                                          │
│  Bank Account Details                    │
│  Confirm your bank account details       │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ Selected Bank Account              │  │
│  │ ┌──────────────────────────────┐   │  │
│  │ │ Chase Bank                   │   │  │
│  │ │ ******7892 · Checking        │   │  │
│  │ └──────────────────────────────┘   │  │
│  └────────────────────────────────────┘  │
│                                          │
│  Important Notes                         │
│  · Funds available in 1-3 business days  │
│  · Verification charge may appear        │
│  · Appears as 'RMINT FINANCE'            │
│                                          │
│  [====== Confirm and Continue ======]    │
│  [         Go Back               ]       │
│                                          │
└─────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a bank account confirmation step. Heading "Bank Account Details" with subtitle. A gray-50 card showing selected bank (name + masked account number). Important Notes bullet list about ACH timing. Full-width "Confirm and Continue" primary button and "Go Back" outline button.

---

### Step 3: Bank Authorization Review

```
┌─────────────────────────────────────────┐
│  ┌────────────────────────────────────┐  │
│  │ [←]  Review Your Bank Payment     │  │
│  │      (muted/30 header bg)         │  │
│  ├────────────────────────────────────┤  │
│  │                                    │  │
│  │  You are about to authorize:       │  │
│  │     $250.00                        │  │
│  │  (text-3xl, primary)               │  │
│  │  ──────────────────────────────    │  │
│  │  From:  Chase ****7892             │  │
│  │  To:    RMINT Finance              │  │
│  │  ──────────────────────────────    │  │
│  │  ┌──────────────────────────────┐  │  │
│  │  │ ℹ IMPORTANT: ACH Bank       │  │  │
│  │  │   Transfer                   │  │  │
│  │  │   Processed via Stripe...    │  │  │
│  │  └──────────────────────────────┘  │  │
│  │                                    │  │
│  │  By clicking you agree to T&C      │  │
│  │                                    │  │
│  │  [== Authorize Payment ($250) ==]  │  │
│  │  [         Cancel             ]    │  │
│  └────────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a payment authorization review card at max-w-md. Muted header with back-arrow + title "Review Your Bank Payment". Body: "You are about to authorize a payment of:" + large "$250.00" in primary color. Separator. From/To details. Separator. Blue info alert about ACH transfer via Stripe. Terms text with link. Two buttons: "Authorize Payment ($250.00)" primary full-width, "Cancel" ghost full-width.

---

### Step 4: Bank Payment Success

```
┌─────────────────────────────────────────┐
│  ┌────────────────────────────────────┐  │
│  │      Payment Initiated!            │  │
│  │                                    │  │
│  │         (⏰) Clock icon            │  │
│  │         (in primary/10 circle)     │  │
│  │                                    │  │
│  │  Your bank transfer of $250.00     │  │
│  │  from Chase (****7892) has been    │  │
│  │  successfully initiated via Stripe.│  │
│  │  ──────────────────────────────    │  │
│  │  WHAT HAPPENS NEXT:                │  │
│  │  1. Funds Clearing: 1-5 days...   │  │
│  │  2. Notification: email...         │  │
│  │  3. Token Delivery: processed...   │  │
│  │  ──────────────────────────────    │  │
│  │  Payment ID: pay_abc123            │  │
│  │  Stripe Charge: ch_xyz789         │  │
│  │                                    │  │
│  │  Check status in your dashboard.   │  │
│  │                                    │  │
│  │  [= Okay, Got It / Dashboard =]   │  │
│  └────────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a bank payment success card at max-w-lg. Centered header "Payment Initiated!" with a Clock icon in a primary-tinted circle. Description paragraph about the initiated transfer. Separator. "WHAT HAPPENS NEXT:" section with 3 numbered steps (Funds Clearing, Notification, Token Delivery). Separator. Payment reference IDs (Payment ID, Stripe Charge ID). Centered note about dashboard. Full-width "Okay, Got It / Back to Dashboard" primary button.

---

### Step 5: Bank Payment Failed

```
┌─────────────────────────────────────────┐
│  ┌────────────────────────────────────┐  │
│  │      (❌) AlertCircle              │  │
│  │      (red-50 circle, destructive)  │  │
│  │                                    │  │
│  │  Payment Authorization Failed      │  │
│  │                                    │  │
│  │  Unable to authorize $250.00       │  │
│  │  from your Chase account...        │  │
│  │                                    │  │
│  │  Error Details                     │  │
│  │  ┌──────────┬───────────────────┐  │  │
│  │  │ Source   │ Stripe            │  │  │
│  │  │ Type     │ Bank Account      │  │  │
│  │  │ Code     │ card_declined     │  │  │
│  │  │ Message  │ Insufficient funds│  │  │
│  │  └──────────┴───────────────────┘  │  │
│  │                                    │  │
│  │  Possible Actions                  │  │
│  │  🔴 Ensure bank details correct    │  │
│  │  🔴 Verify permissions             │  │
│  │  🔴 Try the account again          │  │
│  │  🔴 Select different method         │  │
│  │                                    │  │
│  │  [⚠ Contact Support]  ◄─ red-600  │  │
│  │  [🔄 Retry with Chase] ◄─ outline │  │
│  │  [💳 Diff Bank Account] ◄─ outline │  │
│  │  [💳 Diff Payment Method]◄─ outline│  │
│  └────────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a payment failure card at max-w-lg with shadow-lg. Large red AlertCircle icon (80px) in a red-50 circle. "Payment Authorization Failed" heading. Error description. "Error Details" section with a bordered table (Source, Type, Code in monospace, Message). "Possible Actions" list with red dot indicators. Four stacked buttons: "Contact Support" destructive (red-600), "Retry with {bank}" outline (red border/text), "Choose Different Bank Account" outline, "Select Different Payment Method" outline. Each button has an icon.

---

### Step 6: Crypto Review Payment

```
┌─────────────────────────────────────────┐
│  ┌────────────────────────────────────┐  │
│  │ [←]  Confirm Payment              │  │
│  │ Review your crypto payment details │  │
│  ├────────────────────────────────────┤  │
│  │                                    │  │
│  │  Payment Amount (USD)              │  │
│  │  $250.00  (text-2xl, semibold)     │  │
│  │  ──────────────────────────────    │  │
│  │  🪙 Paying with: 0.15 ETH (Ether) │  │
│  │  👛 From: MetaMask 0xAbc...def     │  │
│  │                                    │  │
│  │  [====== Confirm & Proceed ======] │  │
│  │                                    │  │
│  │  ── OR if processing: ──          │  │
│  │                                    │  │
│  │        (⟳ spinner, primary)       │  │
│  │  Please confirm in your            │  │
│  │  MetaMask wallet.                  │  │
│  │  Waiting for confirmation...       │  │
│  │                                    │  │
│  │  [      Cancel Payment      ]      │  │
│  └────────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a crypto payment review card at max-w-md. Header with back-arrow, "Confirm Payment" title, description. Body: "Payment Amount (USD)" label + "$250.00" in 2xl bold. Separator. Token info (icon + "Paying with" + amount + symbol + name). Wallet info (icon + "From Wallet" + provider + truncated address). "Confirm & Proceed" primary full-width button. Show a processing state variant: large spinning loader icon, "Please confirm the transaction in your MetaMask wallet." + "Waiting for confirmation..." with "Cancel Payment" outline button.

---

### Step 7: Crypto Payment Rejected

```
┌─────────────────────────────────────────┐
│  ┌────────────────────────────────────┐  │
│  │      Payment Cancelled             │  │
│  │      (muted/30 header)             │  │
│  ├────────────────────────────────────┤  │
│  │                                    │  │
│  │      ⚠️ (yellow-500, 64px)         │  │
│  │                                    │  │
│  │  You rejected the transaction      │  │
│  │  in your MetaMask.                 │  │
│  │  No funds have been sent.          │  │
│  │  ──────────────────────────────    │  │
│  │  Details                           │  │
│  │  Intended Amount:     $250.00      │  │
│  │  Intended Token:      ETH          │  │
│  │  Wallet:     MetaMask 0xAbc...     │  │
│  │  Status:     Rejected by user      │  │
│  │              (yellow-600)          │  │
│  │  ──────────────────────────────    │  │
│  │  [=== Try Payment Again ===]       │  │
│  │  [Choose Different Method]         │  │
│  │  [Cancel and Go Back]  ◄─ ghost    │  │
│  └────────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a payment rejection card at max-w-lg. Muted header "Payment Cancelled". Large yellow AlertTriangle icon (64px). "You rejected the transaction in your MetaMask." + "No funds have been sent." Details section between separators: Intended Amount, Token, Wallet, Status ("Rejected by user" in yellow-600). Three buttons: "Try Payment Again" primary, "Choose Different Payment Method" outline, "Cancel and Go Back" ghost.

---

### Step 8: Crypto Payment Failed

```
┌─────────────────────────────────────────┐
│  ┌────────────────────────────────────┐  │
│  │   Payment Failed (destructive)     │  │
│  ├────────────────────────────────────┤  │
│  │                                    │  │
│  │      ❌ (destructive, 64px)        │  │
│  │                                    │  │
│  │  Your payment could not be         │  │
│  │  processed.                        │  │
│  │  ──────────────────────────────    │  │
│  │  Details                           │  │
│  │  Attempted Amount: $250.00         │  │
│  │  Token:            ETH             │  │
│  │  Wallet: MetaMask 0xAbc...         │  │
│  │  Status: Failed (destructive)      │  │
│  │  Reason: Gas estimation failed     │  │
│  │  Tx ID:  0xdef... [Copy]          │  │
│  │  ──────────────────────────────    │  │
│  │  Try again or use different method │  │
│  │                                    │  │
│  │  [=== Retry Payment ===]           │  │
│  │  [Choose Different Method]         │  │
│  │  [Contact Support]  ◄─ ghost       │  │
│  └────────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a crypto payment failure card at max-w-lg. Muted header "Payment Failed" in destructive red. Large red XCircle icon (64px). "Unfortunately, your payment could not be processed." Details between separators: Attempted Amount, Token, Wallet, Status ("Failed" in red), Reason, Transaction ID (monospace + copy button). Help text. Three buttons: "Retry Payment" primary, "Choose Different Payment Method" outline, "Contact Support" ghost.

---

### Step 9: Payment Outcome (Success)

```
┌─────────────────────────────────────────┐
│  ┌────────────────────────────────────┐  │
│  │                                    │  │
│  │      ✅ (green-500, 64px)          │  │
│  │                                    │  │
│  │  Payment Successful!               │  │
│  │  (text-2xl, bold)                  │  │
│  │  Your payment of $250.00 has been  │  │
│  │  confirmed.                        │  │
│  │  ──────────────────────────────    │  │
│  │  SUMMARY                           │  │
│  │  Amount:     $250.00               │  │
│  │  Paid with:  🪙 0.15 ETH          │  │
│  │  From:       👛 MetaMask 0xAbc... │  │
│  │  Tx ID:      0xdef... [Copy] [↗]  │  │
│  │  Status:     Confirmed (green)     │  │
│  │  Timestamp:  Feb 17, 2025 14:30    │  │
│  │  ──────────────────────────────    │  │
│  │  Confirmation sent to your email.  │  │
│  │                                    │  │
│  │  [View Order / Go to Dashboard]    │  │
│  │  (link style, red-600)             │  │
│  │  [Make Another Payment]            │  │
│  │  (outline)                         │  │
│  └────────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a payment success card at max-w-lg. Large green CheckCircle icon (64px). "Payment Successful!" in 2xl bold. Description confirming the amount. Separator. "SUMMARY" section: Amount, Paid with (token icon + amount + symbol), From Wallet (wallet icon + provider + address), Transaction ID (truncated + copy button + explorer link button), Status ("Confirmed" in green), Timestamp. Separator. "Confirmation sent to your email." note. Two buttons: "View Order Details / Go to Dashboard" as a link-style button in red-600, "Make Another Payment (Optional)" outline button.

---

## Part 3: Feature Screens

### Dashboard

**Route**: `/dashboard`
**Status**: Empty placeholder (file has only a comment)

```
(Empty page -- no content implemented yet)
```

---

### Transaction History

**Route**: `/transaction-history`
**Content**: Container with padding

```
CONTENT AREA
┌─────────────────────────────────────────────────────────┐
│                                                          │
│  Transaction History            ◄─ h1, 3xl bold         │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ TRANSACTION TABLE                                  │  │
│  │                                                    │  │
│  │ ┌──────┬────────┬──────┬────────┬────────┬──────┐ │  │
│  │ │ DATE │ TYPE   │ AMT  │ TOKEN  │ STATUS │DETAIL│ │  │
│  │ ├──────┼────────┼──────┼────────┼────────┼──────┤ │  │
│  │ │Feb 17│Purchase│$250  │RMOT-SNG│[●Done] │[View]│ │  │
│  │ │Feb 15│Dividend│ $80  │RMUSD   │[●Done] │[View]│ │  │
│  │ │Feb 10│Deposit │$1000 │USD     │[○Pend] │[View]│ │  │
│  │ └──────┴────────┴──────┴────────┴────────┴──────┘ │  │
│  │                                                    │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a transaction history page. Large "Transaction History" heading (3xl bold). Below: a full-width data table (TransactionTable component) with sortable column headers. Columns: Date, Type, Amount, Token, Status (colored badges), Details (view button). Sample rows showing various transaction types (Purchase, Dividend, Deposit) with green/yellow status badges. Clean fintech table with hover states.

---

## Part 4: Public Campaign Screens

Public screens have no sidebar and no auth requirement. They use a dedicated campaign layout.

### Campaign Page

**Route**: `/campaign/:restaurantId`

```
FULL WIDTH PAGE (no sidebar)
┌─────────────────────────────────────────────────────────────────┐
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ HERO SECTION                                               │  │
│  │ ┌──────────────────────────────────────────────────────┐   │  │
│  │ │ Large hero image (restaurant interior)               │   │  │
│  │ │                                                      │   │  │
│  │ │    Restaurant Name                                   │   │  │
│  │ │    Subtitle / tagline                                │   │  │
│  │ │    Token info badge                                  │   │  │
│  │ └──────────────────────────────────────────────────────┘   │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ RESTAURANT PROFILE SECTION                                 │  │
│  │ Name, description, location, gallery images                │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ INVESTMENT PROPOSITION SECTION                             │  │
│  │ Value proposition, revenue model, expected returns,        │  │
│  │ exit strategy                                              │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ BUSINESS & FINANCIAL SECTION                               │  │
│  │ Business metrics, financial projections, charts            │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ FAQ SECTION                                                │  │
│  │ Accordion-style FAQ items                                  │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ SHARE SECTION (bg-muted/10)                                │  │
│  │                                                            │  │
│  │            Share This Opportunity                          │  │
│  │   Help spread the word about {restaurant}                  │  │
│  │                                                            │  │
│  │   ┌────────────────────────────┐                          │  │
│  │   │ SOCIAL SHARE CARD          │                          │  │
│  │   │ [Twitter] [Facebook]       │                          │  │
│  │   │ [LinkedIn] [Copy Link]     │                          │  │
│  │   └────────────────────────────┘                          │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Figma Make Prompt

> Design a public-facing investment campaign landing page (no sidebar, full width). Vertical scroll with these sections:
>
> **Hero Section**: Full-width hero with large restaurant image, overlaid restaurant name, subtitle/tagline, and token info badge. Dark overlay on image for text readability.
>
> **Restaurant Profile**: Restaurant name, detailed description, location info, and a gallery of images.
>
> **Investment Proposition**: Value proposition heading, revenue model explanation, expected returns metrics, and exit strategy details. Clean card-based layout.
>
> **Business & Financial Section**: Business KPIs, financial projections, charts/metrics.
>
> **FAQ Section**: Accordion-style expandable FAQ items with question/answer pairs.
>
> **Share Section**: Muted background section with "Share This Opportunity" heading, description, and a social share card with buttons for Twitter, Facebook, LinkedIn, and Copy Link (with labels, large size).
>
> Style: Public marketing page, modern fintech, Plus Jakarta Sans, full-width hero, section-based vertical scroll, no sidebar.

---

### Campaign Demo

**Route**: `/campaign/demo`

Same layout as Campaign Page above, using sample/demo data. In Figma, this can be the same frame with placeholder content.

---

### Social Share Demo

**Route**: `/campaign/social-share`

Renders a `<SocialShareDemo />` component -- a demo/playground for the social sharing UI component.

### Figma Make Prompt

> Design a social share component demo page. Container with padding. Shows the SocialShare component in various configurations (with labels, without labels, different sizes). Social platform buttons: Twitter/X, Facebook, LinkedIn, WhatsApp, Copy Link.

---

## Appendix: Screen Count Summary

| Category | Screens | Document |
|----------|---------|----------|
| Investor | 10 | INVESTOR_WIREFRAMES.md |
| Admin | 22 | ADMIN_WIREFRAMES.md |
| Chef | 13 | CHEF_WIREFRAMES.md |
| Auth | 8 | This document (Part 1) |
| Payment Flow | 9 steps | This document (Part 2) |
| Features | 2 | This document (Part 3) |
| Public | 3 | This document (Part 4) |
| **Total** | **67** | |
