import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { desc, eq } from "drizzle-orm";
import { Elysia } from "elysia";
import { db } from "@/db";
import { kycDocuments, kycSubmissions, kycVerifications, users } from "@/db/schema";
import { getStripe } from "@/lib/stripe";
import { authPlugin } from "./auth.plugin";

async function saveFile(
  fileData: FormDataEntryValue,
  uploadsDir: string,
  prefix: string,
): Promise<string | null> {
  if (typeof fileData === "string") {
    if (fileData.startsWith("data:")) {
      const base64 = fileData.split(",")[1];
      if (!base64) return null;
      const buffer = Buffer.from(base64, "base64");
      const ext = fileData.includes("png") ? "png" : "jpg";
      const filename = `${prefix}_${crypto.randomUUID()}.${ext}`;
      const filePath = path.join(uploadsDir, filename);
      await writeFile(filePath, buffer);
      return filePath;
    }
    return null;
  }

  const file = fileData as File;
  if (!file.size) return null;

  const ext = file.name.split(".").pop() || "bin";
  const filename = `${prefix}_${crypto.randomUUID()}.${ext}`;
  const filePath = path.join(uploadsDir, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filePath, buffer);
  return filePath;
}

export const kycRoutes = new Elysia({ prefix: "/kyc" })
  .use(authPlugin)
  .get("/status", async ({ user }) => {
    const submissions = await db
      .select()
      .from(kycSubmissions)
      .where(eq(kycSubmissions.userId, user.id))
      .limit(1);

    if (submissions.length === 0) {
      return { hasSubmission: false, status: "not_started" as const };
    }

    const submission = submissions[0];
    const documents = await db
      .select({
        id: kycDocuments.id,
        documentType: kycDocuments.documentType,
        status: kycDocuments.status,
        uploadedAt: kycDocuments.uploadedAt,
      })
      .from(kycDocuments)
      .where(eq(kycDocuments.kycSubmissionId, submission.id));

    const latestVerification = await db
      .select({
        providerStatus: kycVerifications.providerStatus,
        createdAt: kycVerifications.createdAt,
        verifiedAt: kycVerifications.verifiedAt,
      })
      .from(kycVerifications)
      .where(eq(kycVerifications.kycSubmissionId, submission.id))
      .orderBy(desc(kycVerifications.createdAt))
      .limit(1);

    return {
      hasSubmission: true,
      submission: {
        id: submission.id,
        status: submission.status,
        submittedAt: submission.submittedAt,
        reviewedAt: submission.reviewedAt,
        rejectionReason: submission.rejectionReason,
        onChainRegistered: submission.onChainRegistered,
        onChainTxHash: submission.onChainTxHash,
        countryCode: submission.countryCode,
      },
      verification: latestVerification[0]
        ? {
            providerStatus: latestVerification[0].providerStatus,
            createdAt: latestVerification[0].createdAt,
            verifiedAt: latestVerification[0].verifiedAt,
          }
        : null,
      documents,
    };
  })
  .post("/submit", async ({ user, request, set }) => {
    const formData = await request.formData();

    const personalData = {
      firstName: formData.get("firstName") as string,
      lastName: formData.get("lastName") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      ssn: formData.get("ssn") as string,
      dob: formData.get("dob") as string,
      streetAddress: formData.get("streetAddress") as string,
      city: formData.get("city") as string,
      state: formData.get("state") as string,
      zipCode: formData.get("zipCode") as string,
      country: (formData.get("country") as string) || "US",
    };

    if (!personalData.firstName || !personalData.lastName || !personalData.email) {
      set.status = 400;
      return { error: "First name, last name, and email are required" };
    }

    const existing = await db
      .select()
      .from(kycSubmissions)
      .where(eq(kycSubmissions.userId, user.id))
      .limit(1);

    if (existing.length > 0 && existing[0].status === "approved") {
      set.status = 400;
      return { error: "KYC already approved" };
    }

    if (existing.length > 0 && existing[0].status === "pending_review") {
      set.status = 400;
      return { error: "KYC submission already pending review" };
    }

    const uploadsDir = path.join(process.cwd(), "uploads", user.id);
    await mkdir(uploadsDir, { recursive: true });

    const savedFiles: { type: string; path: string }[] = [];

    const selfieData = formData.get("selfie");
    if (selfieData) {
      const filePath = await saveFile(selfieData, uploadsDir, "selfie");
      if (filePath) savedFiles.push({ type: "selfie", path: filePath });
    }

    const driversLicense = formData.get("driversLicense");
    if (driversLicense) {
      const filePath = await saveFile(driversLicense, uploadsDir, "id_front");
      if (filePath) savedFiles.push({ type: "id_front", path: filePath });
    }

    const utilityBill = formData.get("utilityBill");
    if (utilityBill) {
      const filePath = await saveFile(utilityBill, uploadsDir, "proof_of_address");
      if (filePath) savedFiles.push({ type: "proof_of_address", path: filePath });
    }

    const countryCode = (personalData.country || "US").substring(0, 2).toUpperCase();

    let submission: typeof kycSubmissions.$inferSelect | undefined;
    if (existing.length > 0) {
      [submission] = await db
        .update(kycSubmissions)
        .set({
          status: "pending_review",
          submittedData: personalData,
          submittedAt: new Date(),
          rejectionReason: null,
          countryCode,
          updatedAt: new Date(),
        })
        .where(eq(kycSubmissions.userId, user.id))
        .returning();
    } else {
      [submission] = await db
        .insert(kycSubmissions)
        .values({
          userId: user.id,
          status: "pending_review",
          submittedData: personalData,
          submittedAt: new Date(),
          countryCode,
        })
        .returning();
    }

    for (const file of savedFiles) {
      await db.insert(kycDocuments).values({
        kycSubmissionId: submission.id,
        documentType: file.type as "selfie" | "id_front" | "id_back" | "proof_of_address",
        fileStoragePath: file.path,
        status: "pending",
      });
    }

    await db
      .update(users)
      .set({
        kycStatus: "submitted",
        firstName: personalData.firstName,
        lastName: personalData.lastName,
        phone: personalData.phone,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    return {
      success: true,
      submissionId: submission.id,
      status: submission.status,
    };
  })
  .post("/create-verification-session", async ({ user, set }) => {
    const stripe = getStripe();
    if (!stripe) {
      set.status = 503;
      return { error: "Stripe is not configured. Set STRIPE_SECRET_KEY in .env.local" };
    }

    const submissions = await db
      .select()
      .from(kycSubmissions)
      .where(eq(kycSubmissions.userId, user.id))
      .limit(1);

    if (submissions.length === 0) {
      set.status = 400;
      return { error: "Please submit your KYC information first" };
    }

    const submission = submissions[0];
    if (submission.status === "approved") {
      set.status = 400;
      return { error: "KYC already approved" };
    }

    if (submission.status !== "pending_review") {
      set.status = 400;
      return { error: "KYC submission must be in pending_review status to start verification" };
    }

    const verificationSession = await stripe.identity.verificationSessions.create({
      type: "document",
      options: {
        document: {
          require_matching_selfie: true,
        },
      },
      provided_details: {
        email: user.email || undefined,
        phone: user.phone || undefined,
      },
      metadata: {
        user_id: user.id,
        kyc_submission_id: submission.id,
      },
    });

    await db.insert(kycVerifications).values({
      kycSubmissionId: submission.id,
      provider: "stripe_identity",
      providerSessionId: verificationSession.id,
      providerStatus: verificationSession.status,
    });

    return {
      clientSecret: verificationSession.client_secret,
      sessionId: verificationSession.id,
    };
  });
