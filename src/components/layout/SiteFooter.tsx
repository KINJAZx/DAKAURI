import { FooterView } from "@/components/layout/FooterView";
import { getPublicSettingsData } from "@/lib/services/publicData";

export async function SiteFooter() {
  return <FooterView settings={await getPublicSettingsData()} />;
}
