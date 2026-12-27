import type { StoreSnapshot } from "@/lib/types";

export const DEFAULT_WORKER_URL =
  "https://nd-shop-22-demo.nd-shop-22-cloudflare-demo.workers.dev";

export function getWorkerOrigin() {
  return (process.env.CLOUDFLARE_WORKER_URL || DEFAULT_WORKER_URL).replace(
    /\/+$/,
    "",
  );
}

export async function getStoreSnapshot(): Promise<StoreSnapshot> {
  try {
    const response = await fetch(`${getWorkerOrigin()}/api/store`, {
      next: { revalidate: 30 },
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`Store API returned ${response.status}`);
    }

    const payload = (await response.json()) as Partial<StoreSnapshot>;

    return {
      products: Array.isArray(payload.products) ? payload.products : [],
      settings: payload.settings ?? {},
    };
  } catch {
    return { products: [], settings: {} };
  }
}
