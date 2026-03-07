import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

export function getStripe(): Stripe | null {
  if (!stripeSecretKey) return null;
  return new Stripe(stripeSecretKey, { apiVersion: "2025-01-27.acacia" as Stripe.LatestApiVersion });
}

export async function getOrCreateStripeCustomer(
  stripe: Stripe,
  userId: string,
  email?: string | null,
  existingCustomerId?: string | null
): Promise<string> {
  if (existingCustomerId) return existingCustomerId;

  const customer = await stripe.customers.create({
    email: email || undefined,
    metadata: { rmint_user_id: userId },
  });

  return customer.id;
}

export async function createSetupIntent(
  stripe: Stripe,
  customerId: string
): Promise<Stripe.SetupIntent> {
  return stripe.setupIntents.create({
    customer: customerId,
    payment_method_types: ["us_bank_account"],
    payment_method_options: {
      us_bank_account: {
        financial_connections: { permissions: ["payment_method"] },
      },
    },
  });
}

export async function createPaymentIntent(
  stripe: Stripe,
  customerId: string,
  paymentMethodId: string,
  amount: number,
  reference: string
): Promise<Stripe.PaymentIntent> {
  return stripe.paymentIntents.create({
    amount: Math.round(amount * 100),
    currency: "usd",
    customer: customerId,
    payment_method: paymentMethodId,
    payment_method_types: ["us_bank_account"],
    confirm: true,
    metadata: { reference },
  });
}
