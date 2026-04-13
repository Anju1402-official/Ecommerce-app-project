import { NextResponse } from "next/server";
import Stripe from "stripe";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";

type CheckoutItem = {
  id: number;
  name: string;
  price: number;
};

type CheckoutRequestBody = {
  items: CheckoutItem[];
};

export async function POST(req: Request) {
  try {
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

    if (!stripeSecretKey) {
      return NextResponse.json(
        { error: "Missing STRIPE_SECRET_KEY environment variable" },
        { status: 500 }
      );
    }

    const stripe = new Stripe(stripeSecretKey);
    const body = (await req.json()) as CheckoutRequestBody;
    const baseUrl = process.env.APP_URL ?? new URL(req.url).origin;

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const hasInvalidItem = body.items.some(
      (item) =>
        !item ||
        typeof item.id !== "number" ||
        typeof item.name !== "string" ||
        item.name.trim().length === 0 ||
        typeof item.price !== "number" ||
        !Number.isFinite(item.price) ||
        item.price <= 0
    );

    if (hasInvalidItem) {
      return NextResponse.json({ error: "Invalid cart items" }, { status: 400 });
    }

    await connectDB();

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: body.items.map((item) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: item.name,
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: 1,
      })),
      success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/cancel?session_id={CHECKOUT_SESSION_ID}`,
    });

    await Order.create({
      items: body.items,
      total: body.items.reduce((sum, item) => sum + item.price, 0),
      checkoutSessionId: session.id,
      status: "pending",
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown checkout error";

    console.log("REAL ERROR:", error);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? message
            : "Checkout failed",
      },
      { status: 500 }
    );
  }
}
