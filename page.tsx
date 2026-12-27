import { Storefront } from "@/components/storefront";
import { getStoreSnapshot } from "@/lib/api";

export const revalidate = 30;

export default async function HomePage() {
  const snapshot = await getStoreSnapshot();
  return <Storefront initialProducts={snapshot.products} settings={snapshot.settings} />;
}
