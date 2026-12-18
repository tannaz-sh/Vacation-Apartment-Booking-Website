type OptionSource = { capacity: number; amenities: string[] };

// Keep the preview usable before the first publication. Never suggest example
// amenities once the CMS contains listings.
export function listingFilters(listings: OptionSource[], preview = false) {
  const examples = preview && listings.length === 0;
  const amenities = examples ? ['WLAN', 'Küche', 'Balkon'] : listings.flatMap(item => item.amenities);
  return {
    amenities: [...new Set(amenities)].sort((a, b) => a.localeCompare(b, 'de')),
    maxGuests: examples ? 6 : listings.reduce((max, item) => Math.max(max, item.capacity), 0),
  };
}
