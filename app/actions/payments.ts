"use server";

import axios from "axios";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export async function initializePayment() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in.");
  }

  const plan = "pro";
  const amount = 5000 * 100;

  console.log("Initializing Paystack payment...");
  console.log("User:", user.email);

  const response = await axios.post(
    "https://api.paystack.co/transaction/initialize",
    {
      email: user.email,
      amount,
      metadata: {
        user_id: user.id,
        plan,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  console.log("========== PAYSTACK RESPONSE ==========");
  console.log(JSON.stringify(response.data, null, 2));

  if (!response.data.status) {
    throw new Error(response.data.message);
  }

  const authorizationUrl = response.data.data.authorization_url;

  if (!authorizationUrl) {
    throw new Error("Paystack did not return an authorization URL.");
  }

  console.log("Redirecting to:");
  console.log(authorizationUrl);

  redirect(authorizationUrl);
}