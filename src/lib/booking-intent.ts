// This intent lives only in the current document. A shared URL is never consent.
let pending: { slug: string | null; until: number } | null = null;
export function beginBooking(slug: string | null) {
  pending = { slug, until: Date.now() + 30_000 };
}
export function consumeBooking(slug: string | null) {
  const request = pending;
  pending = null;
  return !!request && request.slug === slug && request.until > Date.now();
}
// Preserve the website's search size on return without adding parameters to Smoobu.
export function listingGuestCount(value: unknown) {
  return typeof value === 'string' && /^(?:[2-9]|[1-9]\d)$/.test(value) ? value : null;
}
export function bookingDestination(slug: string | null, guests?: string | null) {
  if (slug === null) return '/buchen';
  const count = listingGuestCount(guests);
  return '/buchen?unterkunft=' + encodeURIComponent(slug) + (count ? '&gaeste=' + count : '');
}
