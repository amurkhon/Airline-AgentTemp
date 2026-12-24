import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import { answerCancellation, ApiError, fetchCancellation } from '@/lib/api';
import { Cancellation } from '@/lib/types';
import { formatFlightDateLong, formatFlightTime, formatPrice, getSessionId } from '@/lib/utils';

const BUTTON = 'min-h-11 px-5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed';

export default function CancelPage() {
  const router = useRouter();
  const id = typeof router.query.id === 'string' ? router.query.id : undefined;

  const [cancellation, setCancellation] = useState<Cancellation | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (requestId: string) => {
    try {
      const sessionId = getSessionId();
      if (!sessionId) throw new ApiError(404, 'Not found');
      setCancellation(await fetchCancellation(sessionId, requestId));
    } catch (err) {
      // 422: the ID in the address isn't one of ours.
      if (err instanceof ApiError && (err.status === 404 || err.status === 422)) setIsNotFound(true);
      else setError(err instanceof Error ? err.message : 'Something went wrong');
    }
  }, []);

  useEffect(() => {
    // The ID is missing in the first render, before the router is ready.
    if (!id) return;
    const start = async () => { await load(id); };
    start();
  }, [id, load]);

  const answer = async (choice: 'confirm' | 'decline') => {
    const sessionId = getSessionId();
    if (!id || !sessionId || !cancellation) return;
    setIsSending(true);
    setError(null);
    try {
      setCancellation(await answerCancellation(sessionId, id, choice, cancellation.refund_amount));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      // Refused, e.g. expired or a new refund: show what is true now.
      if (err instanceof ApiError) await load(id);
    } finally {
      setIsSending(false);
    }
  };

  const retry = () => {
    setError(null);
    if (id) load(id);
  };

  return (
    <Layout mode="chat">
      <Head>
        <title>Cancel booking · QanotSharq</title>
      </Head>
      <div className="h-full overflow-y-auto bg-cabin px-4 py-10">
        <div className="w-full max-w-lg mx-auto p-6 bg-surface border border-line rounded-2xl">
          {isNotFound ? (
            <>
              <h1 className="text-xl font-bold">Not found</h1>
              <p className="mt-2 text-sm">This cancellation request doesn&apos;t exist, or it belongs to another chat.</p>
            </>
          ) : cancellation ? (
            <Details cancellation={cancellation} isSending={isSending} onAnswer={answer} />
          ) : error ? (
            <button onClick={retry} className={`${BUTTON} border border-line hover:bg-ink/10`}>Try again</button>
          ) : (
            <p className="text-sm text-muted">Loading…</p>
          )}

          {error && <p role="alert" className="mt-4 text-sm font-medium text-red-700">{error}</p>}

          <Link href="/chat" className="inline-flex items-center min-h-11 mt-4 text-sm font-medium text-primary-600 hover:underline">
            Back to chat
          </Link>
        </div>
      </div>
    </Layout>
  );
}

interface DetailsProps {
  cancellation: Cancellation;
  isSending: boolean;
  onAnswer: (choice: 'confirm' | 'decline') => void;
}

function Details({ cancellation, isSending, onAnswer }: DetailsProps) {
  const { flight, passengers, status } = cancellation;
  const refund = formatPrice(cancellation.refund_amount);
  const title = {
    pending: 'Cancel this booking?',
    cancelled: 'Booking cancelled',
    kept: 'Your booking was kept',
    expired: 'This request has expired',
  }[status];

  return (
    <>
      <div role="status">
        <h1 className="text-xl font-bold">{title}</h1>
      </div>
      <dl className="mt-4 space-y-3 text-sm">
        <div>
          <dt className="text-muted">Flight</dt>
          <dd className="font-medium">
            {flight.flight_number} {flight.origin_city} → {flight.destination_city}
            <br />
            {formatFlightDateLong(flight.departure_time)}, {formatFlightTime(flight.departure_time)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">{passengers.length === 1 ? 'Passenger' : 'Passengers'}</dt>
          {passengers.map((name, i) => <dd key={i} className="font-medium">{name}</dd>)}
        </div>
        {(status === 'pending' || status === 'cancelled') && (
          <div>
            <dt className="text-muted">Refund</dt>
            <dd className="text-2xl font-bold tabular-nums">{refund}</dd>
          </div>
        )}
      </dl>

      {status === 'pending' && (
        <>
          <p className="mt-4 text-sm font-medium">This cannot be undone.</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <button
              onClick={() => onAnswer('confirm')}
              disabled={isSending}
              className={`${BUTTON} bg-red-700 hover:bg-red-800 text-white`}
            >
              Cancel my booking
            </button>
            <button
              onClick={() => onAnswer('decline')}
              disabled={isSending}
              className={`${BUTTON} border border-line hover:bg-ink/10`}
            >
              Keep booking
            </button>
          </div>
        </>
      )}
      {status === 'kept' && <p className="mt-4 text-sm">Nothing was cancelled.</p>}
      {status === 'expired' && <p className="mt-4 text-sm">Nothing was cancelled. Ask the assistant again to get a new link.</p>}
    </>
  );
}
