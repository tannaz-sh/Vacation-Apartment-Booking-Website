'use client';

import Link from 'next/link';
import { useParams, usePathname, useSearchParams } from 'next/navigation';
import { beginBooking, bookingDestination } from '@/lib/booking-intent';

type Props = { slug?: string; className?: string; closeMenu?: () => void };
export function BookingLink({ slug, className, closeMenu }: Props) {
  const params = useParams();
  const path = usePathname();
  const guests = useSearchParams().getAll('gaeste');
  const property = slug ?? (path?.startsWith('/ferienwohnungen/') && typeof params?.slug === 'string' ? params.slug : null);
  if (path === '/buchen') return <a className={className} href="#buchungsformular" onClick={event => {
    closeMenu?.();
    if (!event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
      window.dispatchEvent(new Event('start-booking'));
    }
  }}>Buchen</a>;
  return <Link className={className} prefetch={false} href={bookingDestination(property, guests.length === 1 ? guests[0] : null)}
    onClick={closeMenu} onNavigate={() => beginBooking(property)}>
    Buchen
  </Link>;
}
