import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secretKey = process.env.FLW_SECRET_KEY;

  // This endpoint is intentionally limited to sandbox credentials.
  if (!secretKey?.startsWith("FLWSECK_TEST-")) {
    return NextResponse.json(
      { error: "Flutterwave test credentials are not configured" },
      { status: 503 }
    );
  }

  let body: { amount?: unknown; name?: unknown; email?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const amount = Number(body.amount);
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
  const email = typeof body.email === "string" ? body.email.trim().slice(0, 254) : "";

  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 1_000_000) {
    return NextResponse.json(
      { error: "Enter a donation amount between KES 1 and KES 1,000,000" },
      { status: 400 }
    );
  }
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Enter your name and a valid email address" },
      { status: 400 }
    );
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  const txRef = `circle-donation-${randomUUID()}`;

  try {
    const response = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tx_ref: txRef,
        amount,
        currency: "KES",
        redirect_url: new URL("/donate/complete", siteUrl).toString(),
        customer: { name, email },
        customizations: {
          title: "Circle Group Donation",
          description: "Support Circle Group's work",
        },
      }),
      cache: "no-store",
    });

    const result = await response.json();
    const checkoutUrl = result?.data?.link;
    if (!response.ok || result?.status !== "success" || typeof checkoutUrl !== "string") {
      console.error("Flutterwave checkout creation failed:", result?.message || response.status);
      return NextResponse.json(
        { error: "Could not start checkout. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ checkoutUrl });
  } catch (error) {
    console.error("Flutterwave checkout request failed:", error);
    return NextResponse.json(
      { error: "Could not connect to checkout. Please try again." },
      { status: 502 }
    );
  }
}
