CREATE TYPE "public"."kyc_status" AS ENUM('none', 'submitted', 'approved', 'rejected', 'expired');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('pending', 'investor', 'chef', 'admin', 'compliance', 'godmode');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('onboarding', 'active', 'suspended', 'banned');--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"wallet_address" text NOT NULL,
	"eoa_address" text,
	"email" text,
	"role" "user_role" DEFAULT 'pending' NOT NULL,
	"kyc_status" "kyc_status" DEFAULT 'none' NOT NULL,
	"status" "user_status" DEFAULT 'onboarding' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_wallet_address_unique" UNIQUE("wallet_address")
);
