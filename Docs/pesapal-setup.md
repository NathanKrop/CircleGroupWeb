# Pesapal donation checkout

The donation form uses Pesapal API 3.0 hosted checkout. API credentials are used
only by the server, and the return page verifies the transaction status directly
with Pesapal before confirming a donation. Settlement bank details are managed
in the Pesapal business account, not in this website.

## Configure sandbox checkout

1. Get the sandbox consumer key and consumer secret from Pesapal.
2. Register an IPN URL at `https://<your-public-site>/api/donations/ipn` using
   the sandbox API. The URL must be public and use HTTPS; for local development,
   expose the local site through a secure tunnel. Request a token from
   `https://cybqa.pesapal.com/pesapalv3/api/Auth/RequestToken`, then register
   the URL with `POST https://cybqa.pesapal.com/pesapalv3/api/URLSetup/RegisterIPN`
   using that token and this JSON body:

   ```json
   {
     "url": "https://<your-public-site>/api/donations/ipn",
     "ipn_notification_type": "GET"
   }
   ```

   Save the returned `ipn_id`. Sandbox and live credentials/IPN IDs are separate.
3. Add the following values to `.env.local`:

   ```env
   PESAPAL_MODE=sandbox
   PESAPAL_CONSUMER_KEY=your-sandbox-consumer-key
   PESAPAL_CONSUMER_SECRET=your-sandbox-consumer-secret
   PESAPAL_IPN_ID=your-registered-ipn-id
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

4. Run the website and open `/donate`. Use Pesapal's sandbox payment methods
   to verify the hosted checkout and return page. Sandbox transactions do not
   collect real money.

## Enable live payments

Only switch to live payments after the business account is verified and the
settlement account is correct in Pesapal.

1. Register the production IPN URL with Pesapal's live API and save its `ipn_id`.
2. In the production hosting environment, set `PESAPAL_MODE=live`,
   `PESAPAL_CONSUMER_KEY`, `PESAPAL_CONSUMER_SECRET`, `PESAPAL_IPN_ID`, and
   `NEXT_PUBLIC_SITE_URL` to the live credentials, registered IPN ID, and
   production website URL.
3. Deploy. Live mode is refused outside a production build and requires an
   HTTPS website URL.

Never put either Pesapal credential in a `NEXT_PUBLIC_` variable, commit it, or
send it in chat. The notification endpoint acknowledges Pesapal IPN delivery;
the return page independently checks payment status before showing success.
Donation records and donor receipts are not currently stored or sent.
