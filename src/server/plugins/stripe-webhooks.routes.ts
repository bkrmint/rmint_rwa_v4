import { eq } from "drizzle-orm";
import { Elysia } from "elysia";
import type Stripe from "stripe";
import { db } from "@/db";
import {
  bankAccounts,
  bankTransactions,
  kycSubmissions,
  kycVerifications,
  stripePaymentIntents,
  stripePaymentMethods,
  users,
} from "@/db/schema";
import { getStripe } from "@/lib/stripe";

async function handleIdentityVerificationVerified(session: Stripe.Identity.VerificationSession) {
  const userId = session.metadata?.user_id;
  const kycSubmissionId = session.metadata?.kyc_submission_id;
  if (!kycSubmissionId || !userId) return;

  await db
    .update(kycVerifications)
    .set({
      providerStatus: "verified",
      providerResponse: session as unknown as Record<string, unknown>,
      verifiedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(kycVerifications.providerSessionId, session.id));

  await db
    .update(kycSubmissions)
    .set({ status: "approved", reviewedAt: new Date(), updatedAt: new Date() })
    .where(eq(kycSubmissions.id, kycSubmissionId));

  await db
    .update(users)
    .set({ kycStatus: "approved", updatedAt: new Date() })
    .where(eq(users.id, userId));
}

async function handleIdentityVerificationProcessing(session: Stripe.Identity.VerificationSession) {
  const kycSubmissionId = session.metadata?.kyc_submission_id;
  if (!kycSubmissionId) return;

  await db
    .update(kycVerifications)
    .set({
      providerStatus: "processing",
      providerResponse: session as unknown as Record<string, unknown>,
      updatedAt: new Date(),
    })
    .where(eq(kycVerifications.providerSessionId, session.id));
}

async function handleIdentityVerificationRequiresInput(
  session: Stripe.Identity.VerificationSession,
) {
  const kycSubmissionId = session.metadata?.kyc_submission_id;
  if (!kycSubmissionId) return;

  await db
    .update(kycVerifications)
    .set({
      providerStatus: "requires_input",
      providerResponse: session as unknown as Record<string, unknown>,
      updatedAt: new Date(),
    })
    .where(eq(kycVerifications.providerSessionId, session.id));

  await db
    .update(kycSubmissions)
    .set({ status: "resubmission_required", updatedAt: new Date() })
    .where(eq(kycSubmissions.id, kycSubmissionId));
}

async function handleSetupIntentSucceeded(setupIntent: Stripe.SetupIntent) {
  const paymentMethodId =
    typeof setupIntent.payment_method === "string"
      ? setupIntent.payment_method
      : setupIntent.payment_method?.id;

  if (!paymentMethodId) return;

  const [spm] = await db
    .select()
    .from(stripePaymentMethods)
    .where(eq(stripePaymentMethods.stripeSetupIntentId, setupIntent.id))
    .limit(1);

  if (!spm) return;

  await db
    .update(stripePaymentMethods)
    .set({
      stripePaymentMethodId: paymentMethodId,
      providerStatus: "succeeded",
      providerResponse: setupIntent as unknown as Record<string, unknown>,
      updatedAt: new Date(),
    })
    .where(eq(stripePaymentMethods.id, spm.id));

  await db
    .update(bankAccounts)
    .set({ status: "verified", updatedAt: new Date() })
    .where(eq(bankAccounts.id, spm.bankAccountId));
}

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  const [spi] = await db
    .select()
    .from(stripePaymentIntents)
    .where(eq(stripePaymentIntents.stripePaymentIntentId, paymentIntent.id))
    .limit(1);

  if (!spi) return;

  await db
    .update(stripePaymentIntents)
    .set({
      providerStatus: "succeeded",
      providerResponse: paymentIntent as unknown as Record<string, unknown>,
      updatedAt: new Date(),
    })
    .where(eq(stripePaymentIntents.id, spi.id));

  await db
    .update(bankTransactions)
    .set({ status: "completed", updatedAt: new Date() })
    .where(eq(bankTransactions.id, spi.bankTransactionId));
}

async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  const [spi] = await db
    .select()
    .from(stripePaymentIntents)
    .where(eq(stripePaymentIntents.stripePaymentIntentId, paymentIntent.id))
    .limit(1);

  if (!spi) return;

  await db
    .update(stripePaymentIntents)
    .set({
      providerStatus: "failed",
      providerResponse: paymentIntent as unknown as Record<string, unknown>,
      updatedAt: new Date(),
    })
    .where(eq(stripePaymentIntents.id, spi.id));

  await db
    .update(bankTransactions)
    .set({ status: "failed", updatedAt: new Date() })
    .where(eq(bankTransactions.id, spi.bankTransactionId));
}

export const stripeWebhookRoutes = new Elysia({ prefix: "/webhooks" }).post(
  "/stripe",
  async ({ request, set }) => {
    const stripe = getStripe();
    if (!stripe) {
      set.status = 503;
      return { error: "Stripe not configured" };
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      set.status = 503;
      return { error: "Webhook secret not configured" };
    }

    const body = await request.text();
    const signature = request.headers.get("stripe-signature");
    if (!signature) {
      set.status = 400;
      return { error: "Missing stripe-signature header" };
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch {
      set.status = 400;
      return { error: "Invalid webhook signature" };
    }

    switch (event.type) {
      case "identity.verification_session.verified":
        await handleIdentityVerificationVerified(
          event.data.object as Stripe.Identity.VerificationSession,
        );
        break;
      case "identity.verification_session.processing":
        await handleIdentityVerificationProcessing(
          event.data.object as Stripe.Identity.VerificationSession,
        );
        break;
      case "identity.verification_session.requires_input":
        await handleIdentityVerificationRequiresInput(
          event.data.object as Stripe.Identity.VerificationSession,
        );
        break;
      case "setup_intent.succeeded":
        await handleSetupIntentSucceeded(event.data.object as Stripe.SetupIntent);
        break;
      case "payment_intent.succeeded":
        await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;
      case "payment_intent.payment_failed":
        await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
        break;
      default:
        break;
    }

    return { received: true };
  },
);
