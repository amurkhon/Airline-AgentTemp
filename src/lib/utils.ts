import { v4 as uuidv4 } from 'uuid';

export function getSessionId(): string {
  if (typeof window === 'undefined') return uuidv4();

  let sessionId = localStorage.getItem('qanotsharq_session_id');
  if (!sessionId) {
    sessionId = uuidv4();
    localStorage.setItem('qanotsharq_session_id', sessionId);
  }
  return sessionId;
}

export function resetSession(): string {
  const newId = uuidv4();
  if (typeof window !== 'undefined') {
    localStorage.setItem('qanotsharq_session_id', newId);
  }
  return newId;
}

export function generateMessageId(): string {
  return uuidv4();
}

export function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString([], {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function formatDateTime(isoString: string): string {
  return `${formatDate(isoString)} ${formatTime(isoString)}`;
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

// Flight times arrive in each airport's local time with its UTC offset, e.g.
// "2027-01-05T09:00:00+09:00". Read the clock and date from the string itself:
// `new Date()` would shift them to the browser's time zone.
export function formatFlightTime(isoString: string): string {
  return isoString.slice(11, 16);
}

export function formatFlightDate(isoString: string): string {
  return new Date(isoString.slice(0, 10)).toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** Calendar days from local departure to local arrival, e.g. 1 for an overnight flight. */
export function getArrivalDayOffset(departure: string, arrival: string): number {
  const day = (iso: string) => Date.parse(iso.slice(0, 10));
  return Math.round((day(arrival) - day(departure)) / (1000 * 60 * 60 * 24));
}

export function getFlightDuration(departure: string, arrival: string): string {
  const minutes = Math.floor((Date.parse(arrival) - Date.parse(departure)) / (1000 * 60));
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case 'scheduled': return 'bg-green-100 text-green-800';
    case 'confirmed': return 'bg-green-100 text-green-800';
    case 'checked_in': return 'bg-blue-100 text-blue-700';
    case 'delayed': return 'bg-amber-100 text-amber-800';
    case 'departed': return 'bg-blue-100 text-blue-700';
    case 'arrived': return 'bg-gray-100 text-gray-600';
    case 'cancelled': return 'bg-red-100 text-red-700';
    case 'boarding': return 'bg-purple-100 text-purple-700';
    default: return 'bg-gray-100 text-gray-600';
  }
}

export function formatStatus(status: string): string {
  return (status.charAt(0).toUpperCase() + status.slice(1)).replace(/_/g, ' ');
}
