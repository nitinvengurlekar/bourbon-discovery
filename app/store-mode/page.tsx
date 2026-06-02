import { getCatalogPayload } from "@/lib/data/discovery";
import { StoreModeClient } from "./store-mode-client";

export default async function StoreModePage() {
  const catalog = await getCatalogPayload();

  return <StoreModeClient bottles={catalog.bottles} />;
}
