"use client";

import { useAuth } from "@clerk/nextjs";
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { ResolvedLine } from "@/components/cart/cart-page";
import {
  DELIVERY_ADDRESS_MAX_LENGTH,
  DELIVERY_ADDRESS_MIN_LENGTH,
  DELIVERY_FEE_YEN,
  DELIVERY_MIN_SUBTOTAL_YEN,
  DELIVERY_NOTE_MAX_LENGTH,
  DELIVERY_RADIUS_M,
  formatKm,
  normalizePostalCode,
  type Fulfillment,
} from "@/lib/delivery-rules";
import { formatYen } from "@/lib/menu-types";
import { clientLeadMinutes, getPickupSlots, type PickupSlot } from "@/lib/pickup";
import styles from "@/style/shop.module.css";

type CheckoutPanelProps = {
  lines: ResolvedLine[];
  paypalClientId: string | null;
  fulfillment: Fulfillment;
  onFulfillmentChange: (fulfillment: Fulfillment) => void;
  subtotalYen: number;
};

type CheckoutBody =
  | { fulfillment: "pickup"; items: { menuItemId: string; quantity: number }[]; pickupAt: string; phone: string }
  | {
      fulfillment: "delivery";
      items: { menuItemId: string; quantity: number }[];
      pickupAt: string;
      phone: string;
      address: string;
      addressNote?: string;
    };

type AddressCheck =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "ok"; distanceM: number }
  | { status: "error"; message: string };

type QuoteResponse = { ok: true; distanceM: number; feeYen: number } | { ok: false; error: string };

type PostalLookup =
  | { status: "idle" }
  | { status: "searching" }
  | { status: "found" }
  | { status: "error"; message: string };

type PostalResponse = { ok: true; address: string } | { ok: false; error: string };

const PHONE_PATTERN = /^[0-9+\-\s()]{10,16}$/;

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(json.error ?? "エラーが発生しました。");
  return json;
}

export default function CheckoutPanel({
  lines,
  paypalClientId,
  fulfillment,
  onFulfillmentChange,
  subtotalYen,
}: CheckoutPanelProps) {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const [slotsByMode] = useState<Record<Fulfillment, PickupSlot[]>>(() => {
    const now = new Date();
    return {
      pickup: getPickupSlots(now, clientLeadMinutes("pickup")),
      delivery: getPickupSlots(now, clientLeadMinutes("delivery")),
    };
  });
  const [slotValue, setSlotValue] = useState(() => slotsByMode[fulfillment][0]?.value ?? "");
  const [phone, setPhone] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [postalLookup, setPostalLookup] = useState<PostalLookup>({ status: "idle" });
  const addressInputRef = useRef<HTMLInputElement>(null);
  const [address, setAddress] = useState("");
  const [addressNote, setAddressNote] = useState("");
  const [addressCheck, setAddressCheck] = useState<AddressCheck>({ status: "idle" });
  const [error, setError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const paypalOrderRef = useRef<string | null>(null);

  if (!isLoaded) return <p className={styles.note}>読み込み中…</p>;

  if (!isSignedIn) {
    return (
      <div className={styles.payButtons}>
        <p className={styles.infoMessage}>ご注文にはログインが必要です。</p>
        <Link className={styles.primaryButton} href="/sign-in?redirect_url=/cart">ログインして注文する</Link>
        <Link className={styles.outlineButton} href="/sign-up?redirect_url=/cart">新規登録</Link>
      </div>
    );
  }

  const isDelivery = fulfillment === "delivery";
  const slots = slotsByMode[fulfillment];

  const switchMode = (next: Fulfillment) => {
    if (next === fulfillment) return;
    onFulfillmentChange(next);
    setSlotValue(slotsByMode[next][0]?.value ?? "");
    setError(null);
  };

  const checkAddress = async () => {
    setAddressCheck({ status: "checking" });
    try {
      const quote = await postJson<QuoteResponse>("/api/delivery/quote", { address: address.trim() });
      setAddressCheck(quote.ok ? { status: "ok", distanceM: quote.distanceM } : { status: "error", message: quote.error });
    } catch (caught) {
      setAddressCheck({ status: "error", message: caught instanceof Error ? caught.message : "エラーが発生しました。" });
    }
  };

  const searchPostalCode = async () => {
    const code = normalizePostalCode(postalCode);
    if (!code) return;
    setPostalLookup({ status: "searching" });
    try {
      const response = await fetch(`/api/address/postal-code?code=${code}`);
      const json = (await response.json().catch(() => ({ ok: false, error: "エラーが発生しました。" }))) as PostalResponse;
      if (!json.ok) {
        setPostalLookup({ status: "error", message: json.error });
        return;
      }
      setAddress(json.address);
      setAddressCheck({ status: "idle" });
      setPostalLookup({ status: "found" });
      // Let the customer type the 番地 straight away, cursor after the filled town name.
      requestAnimationFrame(() => {
        const input = addressInputRef.current;
        if (!input) return;
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      });
    } catch {
      setPostalLookup({ status: "error", message: "住所の検索に失敗しました。住所を直接入力してください。" });
    }
  };

  const items = lines.map((line) => ({ menuItemId: line.item.id, quantity: line.quantity }));
  const body: CheckoutBody = isDelivery
    ? {
        fulfillment: "delivery",
        items,
        pickupAt: slotValue,
        phone: phone.trim(),
        address: address.trim(),
        ...(addressNote.trim() ? { addressNote: addressNote.trim() } : {}),
      }
    : { fulfillment: "pickup", items, pickupAt: slotValue, phone: phone.trim() };

  const phoneValid = PHONE_PATTERN.test(phone.trim());
  const meetsMinimum = subtotalYen >= DELIVERY_MIN_SUBTOTAL_YEN;
  const deliveryReady = !isDelivery || (meetsMinimum && addressCheck.status === "ok");
  const ready = phoneValid && slotValue !== "" && deliveryReady;

  const payWithStripe = async () => {
    setError(null);
    setRedirecting(true);
    try {
      const { url } = await postJson<{ url: string }>("/api/checkout/stripe", body);
      window.location.assign(url);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "エラーが発生しました。");
      setRedirecting(false);
    }
  };

  return (
    <div className={styles.payButtons}>
      <div className={styles.fulfillmentToggle} role="group" aria-label="受け取り方法">
        <button aria-pressed={!isDelivery} onClick={() => switchMode("pickup")} type="button">
          店舗で受け取り
        </button>
        <button aria-pressed={isDelivery} onClick={() => switchMode("delivery")} type="button">
          デリバリー
        </button>
      </div>

      {isDelivery ? (
        <>
          <p className={styles.note}>
            梅田店から{DELIVERY_RADIUS_M / 1000} km以内にお届けします。配達料 {formatYen(DELIVERY_FEE_YEN)}・
            {formatYen(DELIVERY_MIN_SUBTOTAL_YEN)}以上のご注文から承ります。
          </p>
          {!meetsMinimum ? (
            <p className={styles.infoMessage}>
              デリバリーは{formatYen(DELIVERY_MIN_SUBTOTAL_YEN)}以上から承ります（あと
              {formatYen(DELIVERY_MIN_SUBTOTAL_YEN - subtotalYen)}）。
            </p>
          ) : null}
          <label className={styles.field}>
            郵便番号
            <div className={styles.postalRow}>
              <input
                autoComplete="postal-code"
                inputMode="numeric"
                maxLength={8}
                onChange={(event) => {
                  setPostalCode(event.target.value);
                  setPostalLookup({ status: "idle" });
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void searchPostalCode();
                  }
                }}
                placeholder="530-0012"
                type="text"
                value={postalCode}
              />
              <button
                className={styles.outlineButton}
                disabled={!normalizePostalCode(postalCode) || postalLookup.status === "searching"}
                onClick={searchPostalCode}
                type="button"
              >
                {postalLookup.status === "searching" ? "検索中…" : "住所を検索"}
              </button>
            </div>
            {postalLookup.status === "error" ? (
              <span className={styles.errorMessage} role="alert">{postalLookup.message}</span>
            ) : null}
          </label>
          <label className={styles.field}>
            お届け先住所
            <div className={styles.addressCheck}>
              <input
                ref={addressInputRef}
                autoComplete="street-address"
                maxLength={DELIVERY_ADDRESS_MAX_LENGTH}
                onChange={(event) => {
                  setAddress(event.target.value);
                  setAddressCheck({ status: "idle" });
                }}
                placeholder="大阪市北区芝田1-1-1"
                type="text"
                value={address}
              />
              <button
                className={styles.outlineButton}
                disabled={address.trim().length < DELIVERY_ADDRESS_MIN_LENGTH || addressCheck.status === "checking"}
                onClick={checkAddress}
                type="button"
              >
                {addressCheck.status === "checking" ? "確認中…" : "配達エリアを確認"}
              </button>
            </div>
            {postalLookup.status === "found" && addressCheck.status === "idle" ? (
              <span className={styles.addressHint}>番地を続けて入力してください（例：1-1-3）</span>
            ) : null}
          </label>
          {addressCheck.status === "ok" ? (
            <p className={styles.successMessage} role="status">
              ✓ 配達エリア内です（約{formatKm(addressCheck.distanceM)}）
            </p>
          ) : null}
          {addressCheck.status === "error" ? (
            <p className={styles.errorMessage} role="alert">✗ {addressCheck.message}</p>
          ) : null}
          <label className={styles.field}>
            建物名・部屋番号（任意）
            <input
              autoComplete="address-line2"
              maxLength={DELIVERY_NOTE_MAX_LENGTH}
              onChange={(event) => setAddressNote(event.target.value)}
              placeholder="○○マンション 302号室"
              type="text"
              value={addressNote}
            />
          </label>
        </>
      ) : null}

      {slots.length === 0 ? (
        <p className={styles.infoMessage}>
          {isDelivery
            ? "本日のデリバリー受付は終了しました。店舗での受け取りをご利用ください。"
            : "本日のテイクアウト受付は終了しました（ラストオーダー 21:00）。"}
        </p>
      ) : (
        <label className={styles.field}>
          {isDelivery ? "お届け時間（本日）" : "受け取り時間（本日・梅田店）"}
          <select value={slotValue} onChange={(event) => setSlotValue(event.target.value)}>
            {slots.map((slot) => (
              <option key={slot.value} value={slot.value}>{slot.label}</option>
            ))}
          </select>
        </label>
      )}

      <label className={styles.field}>
        電話番号
        <input
          autoComplete="tel"
          inputMode="tel"
          onChange={(event) => setPhone(event.target.value)}
          placeholder="090-1234-5678"
          type="tel"
          value={phone}
        />
        <small>
          {isDelivery ? "お届けについてお店からご連絡することがあります。" : "受け取りについてお店からご連絡することがあります。"}
        </small>
      </label>

      {error ? <p className={styles.errorMessage} role="alert">{error}</p> : null}

      <button className={styles.primaryButton} disabled={!ready || redirecting} onClick={payWithStripe} type="button">
        {redirecting ? "決済ページへ移動中…" : "カードで支払う（Stripe）"}
      </button>

      {paypalClientId ? (
        <>
          <div className={styles.divider}>または</div>
          <div className={styles.paypalBox}>
            <PayPalScriptProvider
              options={{ clientId: paypalClientId, currency: "JPY", intent: "capture", locale: "ja_JP" }}
            >
              <PayPalButtons
                disabled={!ready}
                forceReRender={[JSON.stringify(body), ready]}
                style={{ layout: "vertical", shape: "pill", label: "paypal", height: 44 }}
                createOrder={async () => {
                  setError(null);
                  const created = await postJson<{ paypalOrderId: string; orderId: string }>(
                    "/api/checkout/paypal/create",
                    body,
                  );
                  paypalOrderRef.current = created.orderId;
                  return created.paypalOrderId;
                }}
                onApprove={async (data) => {
                  const orderId = paypalOrderRef.current;
                  if (!orderId) throw new Error("注文が見つかりません。");
                  await postJson("/api/checkout/paypal/capture", { orderId, paypalOrderId: data.orderID });
                  router.push(`/checkout/success?order=${orderId}`);
                }}
                onCancel={() => setError("PayPalでのお支払いはキャンセルされました。")}
                onError={(caught) => {
                  const message = caught instanceof Error ? caught.message : "PayPalでエラーが発生しました。";
                  setError(message);
                }}
              />
            </PayPalScriptProvider>
          </div>
        </>
      ) : null}

      <p className={styles.note}>
        ご注文後のキャンセルは店舗までお電話ください（06-1234-5678）。価格はすべて税込です。
      </p>
    </div>
  );
}
