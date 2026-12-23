import { useState } from 'react';
import { CancellationRequest } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import BookingCard from './BookingCard';

/** Rejects with a message for the user when the press could not be carried out. */
export type AnswerCancellation = (cancellationId: string, answer: 'confirm' | 'decline') => Promise<void>;

interface CancellationCardProps {
  request: CancellationRequest;
  onAnswer: AnswerCancellation;
}

export default function CancellationCard({ request, onAnswer }: CancellationCardProps) {
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { booking, cancellation_status: status } = request;

  const answer = async (choice: 'confirm' | 'decline') => {
    setIsSending(true);
    setError(null);
    try {
      await onAnswer(request.cancellation_id, choice);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const outcome = {
    pending: null,
    cancelled: booking.total_price != null
      ? `Booking cancelled. Refund: ${formatPrice(booking.total_price)}`
      : 'Booking cancelled.',
    kept: 'Your booking was kept. Nothing was cancelled.',
    expired: 'This request has expired. Ask the assistant again to cancel.',
  }[status];

  return (
    <BookingCard booking={status === 'cancelled' ? { ...booking, status: 'cancelled' } : booking}>
      <div className="mt-4 pt-4 border-t border-line">
        {status === 'pending' && (
          <>
            <p className="text-sm">Cancel this booking? This can&apos;t be undone.</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button
                onClick={() => answer('confirm')}
                disabled={isSending}
                className="min-h-11 px-4 rounded-xl bg-red-700 hover:bg-red-800 text-white text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm cancellation
              </button>
              <button
                onClick={() => answer('decline')}
                disabled={isSending}
                className="min-h-11 px-4 rounded-xl border border-line hover:bg-ink/10 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Keep booking
              </button>
            </div>
          </>
        )}
        <div role="status" className="text-sm font-medium">{outcome}</div>
        {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      </div>
    </BookingCard>
  );
}
