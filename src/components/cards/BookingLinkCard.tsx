import { useState } from 'react';
import Link from 'next/link';
import { getBookingAttempt } from '@/lib/bookingAttempt';
import { BookingOffer } from '@/lib/types';
import { formatFlightDateLong, formatPassengers, formatPrice, formatStatus } from '@/lib/utils';

interface BookingLinkCardProps {
  offer: BookingOffer;
}

/** Only opens the booking page. The final button is there, never in the chat. */
export default function BookingLinkCard({ offer }: BookingLinkCardProps) {
  const { flight } = offer;
  // Coming back from the page: don't invite the user to book the same trip again.
  const [result] = useState(() => getBookingAttempt(offer.booking_url)?.result);

  return (
    <div className="my-3 w-[26rem] max-w-full p-4 bg-surface border border-line rounded-2xl">
      <p className="font-semibold">{flight.flight_number}</p>
      <p className="text-sm">
        {flight.origin_city} → {flight.destination_city}, {formatFlightDateLong(flight.departure_time)}
      </p>
      <p className="mt-1 text-sm">
        {formatPassengers(offer.passengers)}, {formatStatus(offer.fare_class)}
      </p>
      <p className="mt-3 text-2xl font-bold tabular-nums">{formatPrice(offer.total_price)}</p>

      {result ? (
        <p className="mt-4 pt-3 border-t border-line text-sm font-medium">Booked. Your PNR is {result.pnr_code}</p>
      ) : (
        <Link
          href={offer.booking_url}
          className="inline-flex items-center min-h-11 mt-4 px-4 rounded-xl bg-ink hover:bg-primary-900 text-white text-sm font-medium transition-colors"
        >
          Continue to booking
        </Link>
      )}
    </div>
  );
}
