// Public integration address supplied by the operator, not an API secret.
export const configuredBookingEmbed = 'https://login.smoobu.com/de/booking-tool/iframe/1947006';
export function smoobuEmbedUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.origin !== 'https://login.smoobu.com' || url.username || url.password || url.search || url.hash ||
        !/^\/[a-z]{2}\/booking-tool\/iframe\/[1-9]\d*$/.test(url.pathname)) return null;
    return url.href;
  } catch { return null; }
}

// Official group-filter integration, using one CMS-owned property ID.
// https://support.smoobu.com/hc/en-us/articles/360015377680
// Keep raw embed configuration strict; never forward visitor query parameters.
export function smoobuApartmentEmbedUrl(raw: string | undefined, apartmentId: string | null): string | null {
  const base = smoobuEmbedUrl(raw);
  if (!base || !apartmentId || !/^[1-9]\d{0,19}$/.test(apartmentId)) return null;
  const url = new URL(base);
  url.searchParams.set('apartmentGroups[]', apartmentId);
  return url.href;
}
