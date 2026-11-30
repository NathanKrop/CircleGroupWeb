import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const parameters = new URL(request.url).searchParams;
  const orderTrackingId =
    parameters.get("OrderTrackingId") ?? parameters.get("orderTrackingId");
  const orderMerchantReference =
    parameters.get("OrderMerchantReference") ??
    parameters.get("orderMerchantReference");
  const orderNotificationType =
    parameters.get("OrderNotificationType") ??
    parameters.get("orderNotificationType");

  if (!orderTrackingId || !orderMerchantReference || !orderNotificationType) {
    return NextResponse.json({ error: "Invalid Pesapal notification" }, { status: 400 });
  }

  return NextResponse.json({
    orderNotificationType,
    orderTrackingId,
    orderMerchantReference,
    status: 200,
  });
}
