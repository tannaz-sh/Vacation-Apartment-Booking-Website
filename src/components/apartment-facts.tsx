import type { Apartment } from '@/lib/domain';

const sqm = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });

export function ApartmentFacts({ apartment }: { apartment: Apartment }) {
  const { propertyType, city, capacity, areaSqm, bedrooms, bathrooms } = apartment;
  const location = [propertyType, city].filter(Boolean).join(' · ');
  return <div className="rental-facts">
    {location && <p className="rental-location">{location}</p>}
    <ul aria-label="Wohnungsdaten">
      <li>Bis zu {capacity} {capacity === 1 ? 'Gast' : 'Gäste'}</li>
      {areaSqm != null && areaSqm > 0 && <li>{sqm.format(areaSqm)} m²</li>}
      <li>{bedrooms === 0 ? 'Kein separates Schlafzimmer' : bedrooms + ' Schlafzimmer'}</li>
      {bathrooms != null && <li>{bathrooms} Badezimmer</li>}
    </ul>
  </div>;
}
