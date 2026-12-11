import "server-only";
import { z } from "zod";

const ZIPCLOUD_URL = "https://zipcloud.ibsnet.co.jp/api/search";
const LOOKUP_TIMEOUT_MS = 5000;

export type PostalCodeLookup =
  | { ok: true; address: string }
  | { ok: false; reason: "not_found" | "unavailable" };

const zipcloudSchema = z.object({
  status: z.number(),
  results: z
    .array(z.object({ address1: z.string(), address2: z.string(), address3: z.string() }))
    .nullable(),
});

/** Japan Post data via zipcloud. Returns 都道府県 + 市区町村 + 町域 for the first match. */
export async function lookupPostalCode(code: string): Promise<PostalCodeLookup> {
  try {
    const response = await fetch(`${ZIPCLOUD_URL}?zipcode=${code}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`zipcloud HTTP ${response.status}`);

    const json = zipcloudSchema.parse(await response.json());
    if (json.status !== 200) throw new Error(`zipcloud status ${json.status}`);

    const first = json.results?.[0];
    if (!first) return { ok: false, reason: "not_found" };
    return { ok: true, address: `${first.address1}${first.address2}${first.address3}` };
  } catch (error) {
    console.error("[address:postal-code]", error instanceof Error ? error.message : error);
    return { ok: false, reason: "unavailable" };
  }
}
