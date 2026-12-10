import { safeExternalUrl } from "./paths";
import { fetchSanitySiteSettings, type SanitySiteSettings } from "./sanity";

export const POST_CATEGORIES = ["Relacja", "Wydarzenie", "Komunikat", "Archiwum", "Rajd"] as const;

export const SITE = {
  name: "Tradycja w Siodle",
  shortName: "TWS",
  description:
    "Stowarzyszenie miłośników koni, gór i lokalnej tradycji z Beskidu Małego — rajdy, spotkania i kronika regionu.",
  locale: "pl_PL",
  language: "pl",
  region: "Beskid Mały · gmina Andrychów",
} as const;

// Zwięzła nawigacja górna bez przycisku „Menu” — link Kontakt pokazujemy na szerszych ekranach,
// a pełna mapa stron jest naturalnie dostępna w sekcjach strony głównej oraz w stopce.
export const navigation = [
  { href: "/aktualnosci/", label: "Aktualności", desktopOnly: false },
  { href: "/o-nas/", label: "O nas", desktopOnly: false },
  { href: "/wsparcie/", label: "Wsparcie", desktopOnly: false },
  { href: "/kontakt/", label: "Kontakt", desktopOnly: true },
] as const;

// Docelowe adresy profili i dane kontaktowe do uzupełnienia wg CONTENT_TODO.md
export const socialLinks = {
  facebook: "https://www.facebook.com/",
  instagram: "https://www.instagram.com/",
} as const;

export const contactInfo = {
  region: "Gmina Andrychów · Beskid Mały",
  email: "kontakt@tradycjawsiodle.pl",
  phoneDemo: "+48 000 000 000 (numer demonstracyjny)",
  meetingPlace: "Okolice Jawornicy, Targanic i Sułkowic",
} as const;

export const supportChannels = [
  {
    id: "statut",
    title: "Darowizna na działalność statutową",
    badge: "Dane demonstracyjne",
    recipient: "Stowarzyszenie Tradycja w Siodle (dane demonstracyjne)",
    account: "00 1020 0000 0000 0000 0000 0001",
    transferTitle: "Darowizna na cele statutowe — Tradycja w Siodle",
    purpose: "Codzienne funkcjonowanie stowarzyszenia, spotkania lokalne i kronika regionu.",
    qrPayload:
      "|PL|00102000000000000000000001|000000|Stowarzyszenie Tradycja w Siodle|Darowizna statutowa DEMO|||DEMO",
  },
  {
    id: "rajdy",
    title: "Wsparcie rajdów i opieki nad końmi",
    badge: "Dane demonstracyjne",
    recipient: "Stowarzyszenie Tradycja w Siodle (dane demonstracyjne)",
    account: "00 1020 0000 0000 0000 0000 0002",
    transferTitle: "Wsparcie rajdow i opieki nad konmi — Tradycja w Siodle",
    purpose: "Zaplecze tras terenowych, bezpieczeństwo wyjazdów, sprzęt i otwarte pikniki.",
    qrPayload:
      "|PL|00102000000000000000000002|000000|Stowarzyszenie Tradycja w Siodle|Wsparcie rajdow i koni DEMO|||DEMO",
  },
] as const;

export const supportTaxDemo = {
  krs: "0000000000",
  nip: "000-000-00-00",
  specificGoal: "Tradycja w Siodle — Beskid Mały",
} as const;

export const places = ["Sułkowice", "Targanice", "Roczyny", "Czaniec", "Porąbka"] as const;

export function isIndexingAllowed(): boolean {
  const metaEnv =
    typeof import.meta !== "undefined" && import.meta.env
      ? (import.meta.env as Record<string, string | undefined>)
      : {};
  const raw = (metaEnv.PUBLIC_ALLOW_INDEXING ?? process.env.PUBLIC_ALLOW_INDEXING ?? "")
    .trim()
    .toLowerCase();
  return raw === "true" || raw === "1";
}

export function mergeSiteSettings(settings: SanitySiteSettings | null | undefined) {
  const primaryChannel = supportChannels[0];
  return {
    site: {
      ...SITE,
      name: settings?.organizationName?.trim() || SITE.name,
      description: settings?.description?.trim() || SITE.description,
      region: settings?.address?.trim() || SITE.region,
    },
    contact: {
      ...contactInfo,
      region: settings?.address?.trim() || contactInfo.region,
      email: settings?.email?.trim() || contactInfo.email,
      phoneDemo: settings?.phone?.trim() || contactInfo.phoneDemo,
    },
    social: {
      facebook: safeExternalUrl(settings?.facebookUrl ?? undefined) ?? socialLinks.facebook,
      instagram: safeExternalUrl(settings?.instagramUrl ?? undefined) ?? socialLinks.instagram,
    },
    primarySupport: {
      ...primaryChannel,
      recipient: settings?.supportRecipient?.trim() || primaryChannel.recipient,
      account: settings?.supportAccount?.trim() || primaryChannel.account,
      transferTitle: settings?.supportTransferTitle?.trim() || primaryChannel.transferTitle,
    },
  };
}

export async function getResolvedSiteConfig() {
  const settings = await fetchSanitySiteSettings();
  return mergeSiteSettings(settings);
}
