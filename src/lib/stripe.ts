import Stripe from "stripe";

import { env } from "@/env/server";

// Ensure environment variable is set
if (!env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY environment variable is not set");
}

// Create Stripe instance
export const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: "2026-02-25.clover", // Use API version supported by your Stripe library
  typescript: true,
});
