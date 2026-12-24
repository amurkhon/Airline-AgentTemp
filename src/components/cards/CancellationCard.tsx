import Link from 'next/link';
import { CancellationRequest } from '@/lib/types';
import { formatFlightDateLong, formatPrice } from '@/lib/utils';

interface CancellationCardProps {
  request: CancellationRequest;
}

/** Only opens the cancellation page. The final button is there, never in the chat. */
export default function CancellationCard({ request }: CancellationCardProps) {
  const { flight, cancellation_status: status } = request;

  return (
    <div className="my-3 w-[26rem] max-w-full p-4 bg-surface border border-line rounded-2xl">
      <p className="font-semibold">{flight.flight_number}</p>
      <p className="text-sm">
        {flight.origin_city} → {flight.destination_city}, {formatFlightDateLong(flight.departure_time)}
      </p>

      {status === 'pending' ? (
        <Link
          href={request.cancel_url}
          className="inline-flex items-center min-h-11 mt-4 px-4 rounded-xl bg-ink hover:bg-primary-900 text-white text-sm font-medium transition-colors"
        >
          Review cancellation
        </Link>
      ) : (
        <p className="mt-4 pt-3 border-t border-line text-sm font-medium">
          {status === 'cancelled' && `Booking cancelled. Refund: ${formatPrice(request.refund_amount)}`}
          {status === 'kept' && 'Your booking was kept. Nothing was cancelled.'}
          {status === 'expired' && 'This request has expired. Ask the assistant again to cancel.'}
        </p>
      )}
    </div>
  );
}
