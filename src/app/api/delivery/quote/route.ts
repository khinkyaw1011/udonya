import { NextResponse } from "next/server";
import { z } from "zod";
import { getSignedInCustomer, handleRouteError, jsonError, readJson } from "@/lib/api";
import { CheckoutError, deliveryAddressSchema } from "@/lib/checkout";
import { deliveryErrorMessage, quoteDelivery } from "@/lib/delivery";

const quoteRequestSchema = z.object({ address: deliveryAddressSchema });

/** Preview only: checkout re-runs the same check on the server. Signed-in only, to protect the geocoding quota. */
export async function POST(request: Request) {
  const customer = await getSignedInCustomer();
  if (!customer) return jsonError("ログインが必要です。", 401);

  try {
    const parsed = quoteRequestSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      throw new CheckoutError(parsed.error.issues[0]?.message ?? "住所を入力してください。", 400);
    }

    const quote = await quoteDelivery(parsed.data.address);
    if (quote.ok) {
      console.log(`[delivery:quote] ok, ${quote.distanceM} m`);
      return NextResponse.json({ ok: true, distanceM: quote.distanceM, feeYen: quote.feeYen });
    }

    const status = quote.reason === "unavailable" ? 502 : 200;
    return NextResponse.json({ ok: false, error: deliveryErrorMessage(quote.reason) }, { status });
  } catch (error) {
    return handleRouteError("delivery:quote", error);
  }
}
