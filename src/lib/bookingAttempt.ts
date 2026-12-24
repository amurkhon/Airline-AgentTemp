import { v4 as uuidv4 } from 'uuid';
import { BookingResult } from './types';

/** One attempt to book from one booking link, kept for this browser tab. */
interface BookingAttempt {
  /** Sent with every request of this attempt, so that repeating it books only once. */
  key: string;
  result?: BookingResult;
}

const storageKey = (url: string) => `qanotsharq_booking:${url}`;

/** `url` is the path with its query, as in `booking_url`. */
export function getBookingAttempt(url: string): BookingAttempt | null {
  const stored = sessionStorage.getItem(storageKey(url));
  return stored ? JSON.parse(stored) : null;
}

export function startBookingAttempt(url: string): BookingAttempt {
  const attempt = getBookingAttempt(url) ?? { key: uuidv4() };
  sessionStorage.setItem(storageKey(url), JSON.stringify(attempt));
  return attempt;
}

export function finishBookingAttempt(url: string, result: BookingResult): void {
  sessionStorage.setItem(storageKey(url), JSON.stringify({ ...startBookingAttempt(url), result }));
}

export function clearBookingAttempt(url: string): void {
  sessionStorage.removeItem(storageKey(url));
}
