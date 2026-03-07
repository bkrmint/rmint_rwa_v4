# Stripe Identity Webhooks

## What You're Seeing

The **POST /v1/identity/verification_sessions** entry in the Stripe Dashboard is **not a webhook**. It's the **API request** our server makes to Stripe to create a verification session when you click "Verify with Stripe".

### Flow

1. **User clicks "Verify with Stripe"** → Our API `POST /api/kyc/create-verification-session`
2. **Our server calls Stripe** → `POST /v1/identity/verification_sessions` (creates session with `status: "requires_input"`)
3. **Stripe returns** → `client_secret`, session `id` (e.g. `vs_1T3gYo...`)
4. **Frontend** → Opens Stripe modal via `stripe.verifyIdentity(clientSecret)`
5. **User completes flow** → Uploads ID, takes selfie in Stripe modal
6. **Stripe sends webhooks TO our server**:
   - `identity.verification_session.processing` (user submitted, Stripe is reviewing)
   - `identity.verification_session.verified` (success) OR `identity.verification_session.requires_input` (needs more info)

## Receiving Webhooks Locally

1. **Run Stripe CLI** (in a separate terminal):
   ```bash
   bun run stripe:listen
   ```
   Or: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`

2. **Copy the `whsec_...` secret** into `.env.local` as `STRIPE_WEBHOOK_SECRET`

3. **Run your app** (`bun run dev`)

4. **Complete the Stripe verification** in the browser. When you submit in the Stripe modal, you should see events in the `stripe listen` terminal:
   ```
   2026-02-22 12:35:15   --> identity.verification_session.processing [evt_xxx]
   2026-02-22 12:35:16   --> identity.verification_session.verified [evt_xxx]
   ```

## Testing Without Real Verification

The Stripe CLI **cannot** trigger `identity.verification_session.verified` or `identity.verification_session.processing`. It only supports:
- `identity.verification_session.created`
- `identity.verification_session.canceled`
- `identity.verification_session.redacted`

### Dev-Only: Simulate Verified Webhook

In development, you can simulate the verified webhook without completing real Stripe verification:

1. Submit KYC form (Save & Continue to Verification)
2. Optionally click "Verify with Stripe" and cancel (creates a verification record)
3. Call the simulate endpoint (while logged in):
   ```bash
   curl -X POST http://localhost:3000/api/dev/simulate-stripe-verification \
     -H "Cookie: alchemy-account-state=YOUR_STATE"
   ```
   Or from the browser console on the KYC page:
   ```javascript
   fetch('/api/dev/simulate-stripe-verification', { method: 'POST', credentials: 'include' })
     .then(r => r.json())
     .then(console.log);
   ```
4. Refresh the KYC page → You should see "Identity Verified"

## Stripe Test Mode vs Live Mode

- **Test mode** (`sk_test_`, `pk_test_`): Use for development. Verification checks may behave differently.
- **Live mode** (`sk_live_`, `pk_live_`): Real verifications. You must complete the actual flow to receive webhooks.

For full webhook testing with real events, complete the Stripe Identity flow in the modal. With `stripe listen` running, events will be forwarded to your local endpoint.
