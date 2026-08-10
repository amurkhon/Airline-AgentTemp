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
