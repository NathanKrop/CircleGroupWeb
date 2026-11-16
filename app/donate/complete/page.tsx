type SearchParams = {
  status?: string;
  transaction_id?: string;
  tx_ref?: string;
};

type VerifyResult = {
  status?: string;
  data?: {
    status?: string;
    tx_ref?: string;
    currency?: string;
    amount?: number;
  };
};

async function verifyPayment(
  transactionId?: string,
  txRef?: string
): Promise<{ amount: number } | null> {
  const secretKey = process.env.FLW_SECRET_KEY;
  if (!secretKey?.startsWith("FLWSECK_TEST-") || !transactionId || !txRef) return null;

  try {
    const response = await fetch(
      `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`,
      {
        headers: { Authorization: `Bearer ${secretKey}` },
        cache: "no-store",
      }
    );
    if (!response.ok) return null;
    const result = (await response.json()) as VerifyResult;
    const payment = result.data;
    if (
      result.status !== "success" ||
      payment?.status !== "successful" ||
      payment.tx_ref !== txRef ||
      payment.currency !== "KES" ||
      typeof payment.amount !== "number"
    ) {
      return null;
    }
    return { amount: payment.amount };
  } catch {
    return null;
  }
}

export default async function DonationComplete({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const payment = searchParams.status === "successful"
    ? await verifyPayment(searchParams.transaction_id, searchParams.tx_ref)
    : null;

  return (
    <main className="page-intro min-h-[65vh] px-6 py-24">
      <section className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center shadow-soft sm:p-12">
        <p className="eyebrow text-leaf">Circle Group donations</p>
        {payment ? (
          <>
            <h1 className="mt-4 font-display text-4xl text-forest">Thank you for your support.</h1>
            <p className="mt-5 text-ink/70">
              Flutterwave confirmed your KES {payment.amount.toLocaleString()} test donation. This was a sandbox transaction; no real money was collected.
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-4 font-display text-4xl text-forest">Payment not confirmed.</h1>
            <p className="mt-5 text-ink/70">
              We could not verify a successful test payment. If you cancelled checkout, no payment was made. You can return to the donation page and try again.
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
