import { getPesapalAccessToken, getPesapalConfig } from "@/lib/pesapal";

type SearchParams = {
  OrderTrackingId?: string;
  OrderMerchantReference?: string;
};

type PesapalTransaction = {
  status_code?: number;
  merchant_reference?: string;
  currency?: string;
  amount?: number;
};

async function verifyPayment(
  orderTrackingId?: string,
  merchantReference?: string
): Promise<{ amount: number; mode: "sandbox" | "live" } | null> {
  const config = getPesapalConfig();
  if (
    !config ||
    !orderTrackingId ||
    !merchantReference ||
    !/^circle-donation-[0-9a-f-]{36}$/.test(merchantReference)
  ) {
    return null;
  }

  try {
    const token = await getPesapalAccessToken(config);
    const response = await fetch(
      `${config.apiBaseUrl}/api/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(orderTrackingId)}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }
    );
    if (!response.ok) return null;
    const payment = (await response.json()) as PesapalTransaction;
    if (
      payment.status_code !== 1 ||
      payment.merchant_reference !== merchantReference ||
      payment.currency?.toUpperCase() !== "KES" ||
      typeof payment.amount !== "number"
    ) {
      return null;
    }
    return { amount: payment.amount, mode: config.mode };
  } catch {
    return null;
  }
}

export default async function DonationComplete({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const payment = await verifyPayment(
    searchParams.OrderTrackingId,
    searchParams.OrderMerchantReference
  );

  return (
    <main className="page-intro min-h-[65vh] px-6 py-24">
      <section className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center shadow-soft sm:p-12">
        <p className="eyebrow text-leaf">Circle Group donations</p>
        {payment ? (
          <>
            <h1 className="mt-4 font-display text-4xl text-forest">Thank you for your support.</h1>
            <p className="mt-5 text-ink/70">
              Pesapal confirmed your KES {payment.amount.toLocaleString()} {payment.mode === "sandbox" ? "sandbox donation. No real money was collected." : "donation."}
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-4 font-display text-4xl text-forest">Payment not confirmed.</h1>
            <p className="mt-5 text-ink/70">
              We could not verify a completed payment. If you cancelled checkout or the payment is still processing, no donation has been confirmed. You can return to the donation page and try again.
            </p>
          </>
        )}
        <a href="/donate" className="mt-8 inline-flex rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white transition hover:bg-leaf">
          Return to donations
        </a>
      </section>
    </main>
  );
}
