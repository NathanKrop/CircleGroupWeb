import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getPesapalAccessToken, getPesapalConfig } from "@/lib/pesapal";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const config = getPesapalConfig();

  if (!config) {
    return NextResponse.json(
      { error: "Pesapal checkout is not configured for the selected mode" },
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

  const merchantReference = `circle-donation-${randomUUID()}`;
  const [firstName, ...lastNameParts] = name.split(/\s+/);

  try {
    const token = await getPesapalAccessToken(config);
    const response = await fetch(`${config.apiBaseUrl}/api/Transactions/SubmitOrderRequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: merchantReference,
        amount,
        currency: "KES",
        description: "Circle Group donation",
        callback_url: new URL("/donate/complete", config.siteUrl).toString(),
        notification_id: config.ipnId,
        billing_address: {
          email_address: email,
          first_name: firstName,
          last_name: lastNameParts.join(" ") || firstName,
          country_code: "KE",
        },
      }),
      cache: "no-store",
    });

    const result = (await response.json()) as { redirect_url?: unknown };
    const checkoutUrl =
      typeof result.redirect_url === "string" ? new URL(result.redirect_url) : null;
    if (
      !response.ok ||
      !checkoutUrl ||
      checkoutUrl.protocol !== "https:" ||
      checkoutUrl.hostname !== new URL(config.apiBaseUrl).hostname
    ) {
      console.error("Pesapal checkout creation failed with HTTP", response.status);
      return NextResponse.json(
        { error: "Could not start checkout. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ checkoutUrl: checkoutUrl.toString() });
  } catch (error) {
    console.error("Pesapal checkout request failed:", error);
    return NextResponse.json(
      { error: "Could not connect to checkout. Please try again." },
      { status: 502 }
    );
  }
}
