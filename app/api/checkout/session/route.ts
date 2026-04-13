import { NextResponse } from "next/server";
import Stripe from "stripe";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";

export async function GET(req: Request) {
  try {
    const sessionId = new URL(req.url).searchParams.get("session_id");

    if (!sessionId) {
      return NextResponse.json(
        { error: "Missing session_id query parameter" },
        { status: 400 }
      );
    }

    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

    if (!stripeSecretKey) {
      return NextResponse.json(
        { error: "Missing STRIPE_SECRET_KEY environment variable" },
        { status: 500 }
      );
    }

    const stripe = new Stripe(stripeSecretKey);
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    await connectDB();

    const nextStatus =
      session.payment_status === "paid"
        ? "paid"
        : session.status === "expired"
          ? "canceled"
          : "pending";

    const order = await Order.findOneAndUpdate(
      { checkoutSessionId: sessionId },
      {
        $set: {
          status: nextStatus,
          paidAt: session.payment_status === "paid" ? new Date() : undefined,
        },
      },
      { new: true }
    );

    return NextResponse.json({
      paymentStatus: session.payment_status,
      checkoutStatus: session.status,
      orderStatus: order?.status ?? null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown checkout session error";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
