import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    // =====================================================
    // Get Raw Body
    // =====================================================

    const body = await request.text();

    console.log(
      "📨 Raw body received:",
      body.substring(0, 200) + "..."
    );

    // =====================================================
    // Verify Paystack Signature
    // =====================================================

    const signature = request.headers.get("x-paystack-signature");

    if (!process.env.PAYSTACK_SECRET_KEY) {
      console.error("❌ PAYSTACK_SECRET_KEY missing");

      return NextResponse.json(
        { message: "Server configuration error" },
        { status: 500 }
      );
    }

    const hash = crypto
      .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
      .update(body)
      .digest("hex");

    if (hash !== signature) {
      console.error("❌ Invalid Paystack signature");

      return NextResponse.json(
        { message: "Invalid signature" },
        { status: 401 }
      );
    }

    // =====================================================
    // Parse Event
    // =====================================================

    const event = JSON.parse(body);

    console.log("✅ Webhook Event:", event.event);

    // =====================================================
    // Handle Successful Payment
    // =====================================================

    if (event.event === "charge.success") {
      const metadata = event.data.metadata;

      if (!metadata?.user_id || !metadata?.plan) {
        console.error("❌ Missing metadata:", metadata);

        return NextResponse.json(
          { message: "Missing metadata" },
          { status: 400 }
        );
      }

      console.log(
        `📝 Processing payment for user: ${metadata.user_id}`
      );

      // =====================================================
      // Update Subscription
      // =====================================================

      const { error: subscriptionError } = await supabase
        .from("subscriptions")
        .upsert(
          {
            user_id: metadata.user_id,
            plan: metadata.plan,
            status: "active",
            customer_code: event.data.customer.customer_code,
            subscription_code:
              event.data.subscription?.subscription_code ?? null,
          },
          {
            onConflict: "user_id",
          }
        );

      if (subscriptionError) {
        console.error(
          "❌ Subscription Error:",
          subscriptionError
        );

        return NextResponse.json(
          {
            message: "Subscription update failed",
            error: subscriptionError.message,
          },
          { status: 500 }
        );
      }

      console.log("✅ Subscription updated.");

      // =====================================================
      // Save Payment History
      // =====================================================

      const { error: paymentError } = await supabase
        .from("payments")
        .upsert(
          {
            user_id: metadata.user_id,

            reference: event.data.reference,

            amount: event.data.amount,

            currency: event.data.currency,

            status: event.data.status,

            payment_method: event.data.channel,

            gateway: "paystack",

            paid_at: event.data.paid_at,
          },
          {
            onConflict: "reference",
          }
        );

      if (paymentError) {
        console.error(
          "❌ Payment Insert Error:",
          paymentError
        );

        return NextResponse.json(
          {
            message: "Payment insert failed",
            error: paymentError.message,
          },
          { status: 500 }
        );
      }

      console.log("💰 Payment recorded.");
      console.log("🎉 Payment workflow completed.");
    }

    // =====================================================
    // Success
    // =====================================================

    return NextResponse.json({
      received: true,
    });
  } catch (error) {
    console.error("🔥 Webhook Error:", error);

    return NextResponse.json(
      {
        message: "Internal server error",
        error: String(error),
      },
      { status: 500 }
    );
  }
}