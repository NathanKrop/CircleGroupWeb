# Flutterwave sandbox setup

The donation checkout uses Flutterwave Standard hosted checkout. The server creates each checkout and keeps the Flutterwave secret key off the browser. The return page verifies the transaction with Flutterwave before showing a successful test payment.

## Configure local test mode

1. In the Flutterwave dashboard, switch to **Test mode** and copy the test secret key (`FLWSECK_TEST-...`). Do not use a live key.
2. Add these entries to your local `.env.local` file:

   ```env
   FLW_SECRET_KEY=FLWSECK_TEST-your-test-secret-key
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. Start the Next.js development server and open `/donate`. Enter a whole amount in KES and a name and email, then continue to Flutterwave checkout.
4. Complete a sandbox payment using the test payment details provided in the Flutterwave dashboard or documentation. Flutterwave returns to `/donate/complete`, where the server checks the transaction status, reference, and currency.

The checkout endpoint rejects keys without the test-key prefix, so it cannot be used with a live Flutterwave secret. Do not add the test key to a `NEXT_PUBLIC_` variable or commit `.env.local`.

This first integration does not save donation records to the database or send donor receipts. Add those after the organisation confirms the required accounting and notification workflow. Live payouts and bank settlement setup should wait for Flutterwave's guidance about the organisation name change.
