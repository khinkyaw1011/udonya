import { NextResponse, type NextRequest } from "next/server";
import { getSignedInCustomer, jsonError } from "@/lib/api";
import { normalizePostalCode } from "@/lib/delivery-rules";
import { lookupPostalCode } from "@/lib/postal-code";

/** Read-only helper for the delivery form. Signed-in only, so the app is not an open proxy. */
export async function GET(request: NextRequest) {
  const customer = await getSignedInCustomer();
  if (!customer) return jsonError("ログインが必要です。", 401);

  const code = normalizePostalCode(request.nextUrl.searchParams.get("code") ?? "");
  if (!code) return jsonError("郵便番号は7桁の数字で入力してください。", 400);

  const result = await lookupPostalCode(code);
  if (result.ok) {
    console.log(`[address:postal-code] ${code.slice(0, 3)}-**** found`);
    return NextResponse.json({ ok: true, address: result.address });
  }
  if (result.reason === "not_found") {
    return NextResponse.json({ ok: false, error: "郵便番号が見つかりませんでした。" });
  }
  return NextResponse.json(
    { ok: false, error: "住所の検索に失敗しました。住所を直接入力してください。" },
    { status: 502 },
  );
}
