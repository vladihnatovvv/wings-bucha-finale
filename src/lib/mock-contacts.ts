import type { SiteContacts } from "@/lib/admin-store";

/**
 * ТИМЧАСОВО: тестові контакти для віджета. Працює лише в `npm run dev`,
 * у базу нічого не пише. Прибрати перед комітом.
 */
export function withMockContacts(contacts: SiteContacts): SiteContacts {
  if (!import.meta.env.DEV) return contacts;
  return {
    ...contacts,
    telegramUrl: contacts.telegramUrl || "https://t.me/example",
    whatsappUrl: contacts.whatsappUrl || "https://example.com/whatsapp",
    instagramUrl: contacts.instagramUrl || "https://example.com/instagram",
    phoneHref: contacts.phoneHref || "+380000000000",
  };
}
