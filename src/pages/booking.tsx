import { FormEvent, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import { ApiError, createBooking, fetchAirports, fetchBookableFlights } from '@/lib/api';
import { clearBookingAttempt, finishBookingAttempt, getBookingAttempt, startBookingAttempt } from '@/lib/bookingAttempt';
import { Airport, BookingResult, FareClass, FlightResult, PassengerName } from '@/lib/types';
import {
  formatFlightDateLong, formatFlightTime, formatPassengers, formatPrice, formatStatus, getSessionId,
} from '@/lib/utils';

const MAX_PASSENGERS = 9;
const BUTTON = 'min-h-11 px-5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
const FIELD = 'block w-full min-h-11 mt-1 px-3 rounded-xl border border-line bg-surface text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-400/40 focus:border-primary-500';
const NO_NAME: PassengerName = { first_name: '', last_name: '' };

interface Trip {
  origin: string;
  destination: string;
  date: string;
  flightNumber: string;
  fareClass: FareClass;
}

const priceOf = (flight: FlightResult, fareClass: FareClass) =>
  (fareClass === 'business' ? flight.business_price : flight.economy_price) ?? null;

const messageOf = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong');

export default function BookingPage() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [step, setStep] = useState<'form' | 'review'>('form');
  const [airports, setAirports] = useState<Airport[]>([]);
  const [flights, setFlights] = useState<FlightResult[]>([]);
  const [trip, setTrip] = useState<Trip>({ origin: '', destination: '', date: '', flightNumber: '', fareClass: 'economy' });
  const [names, setNames] = useState<PassengerName[]>([NO_NAME]);
  const [isLoadingFlights, setIsLoadingFlights] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BookingResult | null>(null);
  // Only the answer to the newest flight request counts.
  const requestRef = useRef(0);

  const loadRoute = useCallback(async (next: Trip) => {
    const request = ++requestRef.current;
    setFlights([]);
    if (!next.origin || !next.destination || !next.date) return;
    setIsLoadingFlights(true);
    try {
      const found = await fetchBookableFlights({ origin: next.origin, destination: next.destination, date: next.date });
      if (request === requestRef.current) setFlights(found);
    } catch (err) {
      if (request === requestRef.current) setError(messageOf(err));
    } finally {
      if (request === requestRef.current) setIsLoadingFlights(false);
    }
  }, []);

  // Fill in the trip from the link. The link has no price; that comes from the server.
  useEffect(() => {
    if (!router.isReady) return;
    let isActive = true;
    const text = (name: string) => (typeof router.query[name] === 'string' ? router.query[name] : '');
    const date = text('date');
    const flightNumber = text('flight_number');
    const count = Math.min(Math.max(Number.parseInt(text('passengers'), 10) || 1, 1), MAX_PASSENGERS);

    async function start() {
      setResult(getBookingAttempt(router.asPath)?.result ?? null);
      setNames(Array.from({ length: count }, () => NO_NAME));
      try {
        const [allAirports, [flight]] = await Promise.all([
          fetchAirports(),
          date && flightNumber ? fetchBookableFlights({ flight_number: flightNumber, date }) : Promise.resolve([]),
        ]);
        if (!isActive) return;
        const next: Trip = {
          origin: flight?.origin ?? '',
          destination: flight?.destination ?? '',
          date,
          flightNumber: flight?.flight_number ?? '',
          fareClass: text('fare_class') === 'business' ? 'business' : 'economy',
        };
        setAirports(allAirports);
        setTrip(next);
        if (flightNumber && !flight) setError(`${flightNumber} can't be booked on this date. Please choose another flight.`);
        await loadRoute(next);
      } catch (err) {
        if (isActive) setError(messageOf(err));
      } finally {
        if (isActive) setIsReady(true);
      }
    }

    start();
    return () => { isActive = false; };
  }, [router.isReady, router.asPath, router.query, loadRoute]);

  const flight = flights.find((f) => f.flight_number === trip.flightNumber);
  const price = flight ? priceOf(flight, trip.fareClass) : null;
  const total = price != null ? price * names.length : null;
  const seatsLeft = flight ? (trip.fareClass === 'business' ? flight.business_seats : flight.economy_seats) ?? 0 : 0;
  const isFull = flight !== undefined && seatsLeft < names.length;

  const changeRoute = (change: Partial<Trip>) => {
    const next = { ...trip, ...change, flightNumber: '' };
    setError(null);
    setTrip(next);
    loadRoute(next);
  };

  const changeCount = (count: number) => {
    setNames((prev) => Array.from({ length: count }, (_, i) => prev[i] ?? NO_NAME));
  };

  const changeName = (index: number, change: Partial<PassengerName>) => {
    setNames((prev) => prev.map((name, i) => (i === index ? { ...name, ...change } : name)));
  };

  const review = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setStep('review');
  };

  const confirm = async () => {
    if (total == null) return;
    setIsSending(true);
    setError(null);
    try {
      const booked = await createBooking(getSessionId(), {
        idempotency_key: startBookingAttempt(router.asPath).key,
        flight_number: trip.flightNumber,
        date: trip.date,
        fare_class: trip.fareClass,
        passengers: names,
        expected_total: total,
      });
      finishBookingAttempt(router.asPath, booked);
      setResult(booked);
    } catch (err) {
      setError(messageOf(err));
      // Refused, e.g. a new price or no seats: show what is true now.
      if (err instanceof ApiError) await loadRoute(trip);
    } finally {
      setIsSending(false);
    }
  };

  const bookAnother = () => {
    clearBookingAttempt(router.asPath);
    setResult(null);
    setStep('form');
    setNames(names.map(() => NO_NAME));
    loadRoute(trip);
  };

  let content: ReactNode;
  if (!isReady) {
    content = <p className="text-sm text-muted">Loading…</p>;
  } else if (result) {
    content = (
      <>
        <div role="status">
          <h1 className="text-xl font-bold">Your flight is booked</h1>
          <p className="mt-4 text-sm text-muted">Your PNR</p>
          <p className="font-mono text-3xl font-bold tracking-wider">{result.pnr_code}</p>
        </div>
        <p className="mt-2 text-sm">Keep it: with the PNR and a passenger&apos;s last name you can find or cancel the booking.</p>
        <Summary
          flight={result.flight}
          fareClass={result.fare_class}
          names={result.passengers}
          total={result.total_price}
        />
        <button onClick={bookAnother} className={`${BUTTON} mt-5 border border-line hover:bg-ink/10`}>
          Book another flight
        </button>
      </>
    );
  } else if (step === 'review') {
    content = (
      <>
        <h1 className="text-xl font-bold">Check your booking</h1>
        {flight && (
          <Summary
            flight={flight}
            fareClass={trip.fareClass}
            names={names.map((n) => `${n.first_name.trim()} ${n.last_name.trim()}`)}
            total={total}
          />
        )}
        <div className="flex flex-wrap gap-3 mt-5">
          <button
            onClick={confirm}
            disabled={isSending || isLoadingFlights || total == null || isFull}
            className={`${BUTTON} bg-ink hover:bg-primary-900 text-white`}
          >
            Confirm booking
          </button>
          <button
            onClick={() => { setError(null); setStep('form'); }}
            disabled={isSending}
            className={`${BUTTON} border border-line hover:bg-ink/10`}
          >
            Change details
          </button>
        </div>
      </>
    );
  } else {
    content = (
      <form onSubmit={review}>
        <h1 className="text-xl font-bold">Book a flight</h1>

        <div className="grid sm:grid-cols-2 gap-4 mt-5">
          <AirportSelect label="From" value={trip.origin} airports={airports} onChange={(origin) => changeRoute({ origin })} />
          <AirportSelect label="To" value={trip.destination} airports={airports} onChange={(destination) => changeRoute({ destination })} />
          <label className="text-sm font-medium">
            Date
            <input type="date" required value={trip.date} onChange={(e) => changeRoute({ date: e.target.value })} className={FIELD} />
          </label>
          <label className="text-sm font-medium">
            Flight
            <select
              required
              value={trip.flightNumber}
              onChange={(e) => setTrip({ ...trip, flightNumber: e.target.value })}
              className={FIELD}
            >
              <option value="">{isLoadingFlights ? 'Loading…' : flights.length > 0 ? 'Choose a flight' : 'No flights on this date'}</option>
              {flights.map((f) => (
                <option key={f.flight_number} value={f.flight_number}>
                  {f.flight_number}, {formatFlightTime(f.departure_time)} – {formatFlightTime(f.arrival_time)}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Class
            <select
              value={trip.fareClass}
              onChange={(e) => setTrip({ ...trip, fareClass: e.target.value as FareClass })}
              className={FIELD}
            >
              {(['economy', 'business'] as const).map((fareClass) => (
                <option key={fareClass} value={fareClass}>
                  {formatStatus(fareClass)}
                  {flight && priceOf(flight, fareClass) != null && `, ${formatPrice(priceOf(flight, fareClass)!)} each`}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Passengers
            <select value={names.length} onChange={(e) => changeCount(Number(e.target.value))} className={FIELD}>
              {Array.from({ length: MAX_PASSENGERS }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
            </select>
          </label>
        </div>

        <h2 className="mt-7 font-bold">Passenger names</h2>
        <p className="mt-1 text-sm text-muted">As in the passport, in the letters A-Z.</p>
        {names.map((name, i) => (
          <fieldset key={i} className="mt-4">
            <legend className="text-sm font-medium text-muted">Passenger {i + 1}</legend>
            <div className="grid sm:grid-cols-2 gap-4 mt-1">
              <NameInput label="First name" value={name.first_name} onChange={(first_name) => changeName(i, { first_name })} />
              <NameInput label="Last name" value={name.last_name} onChange={(last_name) => changeName(i, { last_name })} />
            </div>
          </fieldset>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-3 mt-7 pt-5 border-t border-line">
          <p className="text-sm">
            Total
            <span className="block text-2xl font-bold tabular-nums">{total != null ? formatPrice(total) : '–'}</span>
          </p>
          <button type="submit" disabled={total == null || isFull} className={`${BUTTON} bg-ink hover:bg-primary-900 text-white`}>
            Review booking
          </button>
        </div>
        {isFull && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-700">
            Only {seatsLeft} {seatsLeft === 1 ? 'seat' : 'seats'} left in this class.
          </p>
        )}
      </form>
    );
  }

  return (
    <Layout mode="chat">
      <Head>
        <title>Book a flight · QanotSharq</title>
      </Head>
      <div className="relative h-full overflow-y-auto bg-cabin px-4 py-10">
        <div className="w-full max-w-2xl mx-auto">
          <p className="mb-4 text-sm">
            <strong>This is a demo.</strong> No real ticket is issued and nothing is charged. Please don&apos;t enter real
            passport data.
          </p>
          <div className="p-6 bg-surface border border-line rounded-2xl">
            {content}
            {error && <p role="alert" className="mt-4 text-sm font-medium text-red-700">{error}</p>}
            <Link href="/chat" className="flex w-fit items-center min-h-11 mt-4 text-sm font-medium text-primary-600 hover:underline">
              Back to chat
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}

interface AirportSelectProps {
  label: string;
  value: string;
  airports: Airport[];
  onChange: (code: string) => void;
}

function AirportSelect({ label, value, airports, onChange }: AirportSelectProps) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select required value={value} onChange={(e) => onChange(e.target.value)} className={FIELD}>
        <option value="">Choose a city</option>
        {airports.map(({ code, city }) => <option key={code} value={code}>{city} ({code})</option>)}
      </select>
    </label>
  );
}

interface NameInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function NameInput({ label, value, onChange }: NameInputProps) {
  return (
    <label className="text-sm font-medium">
      {label}
      <input
        type="text"
        required
        maxLength={50}
        // The same rule as on the server.
        pattern="\s*[A-Za-z][A-Za-z '\-]*"
        title="Letters A-Z only, as in the passport"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={FIELD}
      />
    </label>
  );
}

interface SummaryProps {
  flight: Pick<FlightResult, 'flight_number' | 'origin_city' | 'destination_city' | 'departure_time'>;
  fareClass: FareClass;
  names: string[];
  total: number | null;
}

function Summary({ flight, fareClass, names, total }: SummaryProps) {
  return (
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
        <dt className="text-muted">{formatPassengers(names.length)}, {formatStatus(fareClass)}</dt>
        {names.map((name, i) => <dd key={i} className="font-medium">{name}</dd>)}
      </div>
      <div>
        <dt className="text-muted">Total</dt>
        <dd className="text-2xl font-bold tabular-nums">{total != null ? formatPrice(total) : '–'}</dd>
      </div>
    </dl>
  );
}
