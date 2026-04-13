import Link from "next/link";
import Stripe from "stripe";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";

export const dynamic = "force-dynamic";

type SuccessPageProps = {
  searchParams: Promise<{
    session_id?: string;
  }>;
};

export default async function SuccessPage({
  searchParams,
}: SuccessPageProps) {
  const { session_id: sessionId } = await searchParams;

  let title = "Missing checkout session";
  let message =
    "We could not verify this payment because no session id was provided.";

  if (sessionId) {
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

    if (!stripeSecretKey) {
      title = "Unable to verify payment";
      message = "Stripe is not configured on the server.";
    } else {
      try {
        const stripe = new Stripe(stripeSecretKey);
        const session = await stripe.checkout.sessions.retrieve(sessionId);

        await connectDB();

        const nextStatus =
          session.payment_status === "paid"
            ? "paid"
            : session.status === "expired"
              ? "canceled"
              : "pending";

        await Order.findOneAndUpdate(
          { checkoutSessionId: sessionId },
          {
            $set: {
              status: nextStatus,
              paidAt: session.payment_status === "paid" ? new Date() : undefined,
            },
          }
        );

        if (session.payment_status === "paid") {
          title = "Payment successful";
          message =
            "Your payment was confirmed and your order has been marked as paid.";
        } else if (session.status === "expired") {
          title = "Payment not completed";
          message = "This checkout session expired before payment was completed.";
        } else {
          title = "Payment not completed";
          message = "This checkout session has not been paid yet.";
        }
      } catch (error) {
        title = "Verification error";
        message =
          error instanceof Error
            ? error.message
            : "We ran into a problem while checking the payment status.";
      }
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-black p-6 text-white">
      <div className="w-full max-w-md rounded-2xl border border-gray-800 bg-gray-950 p-8 text-center">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-4 text-gray-300">{message}</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded bg-white px-5 py-2 text-black"
        >
          Back to store
        </Link>
      </div>
    </main>
  );
}
