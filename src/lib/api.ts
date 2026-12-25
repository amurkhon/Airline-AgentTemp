import {
  Airport, BookingResult, Cancellation, ChatRequest, ChatResponse, ChatStreamEvent, FlightResult, NewBooking,
  StoredMessage,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const REQUEST_TIMEOUT = 30000; // 30 seconds; for a chat reply, without any new data

/** The server answered with an error status. `detail` is written for the user. */
export class ApiError extends Error {
  constructor(public status: number, public detail: string) {
    super(detail);
  }
}

async function checkStatus(response: Response): Promise<void> {
  if (response.ok) return;
  const body = await response.json().catch(() => null);
  // For a 422 FastAPI sends a list of field errors, not a sentence.
  const detail = typeof body?.detail === 'string' ? body.detail : 'Invalid request — please check what you entered';
  throw new ApiError(response.status, detail);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal });

    await checkStatus(response);
    return await response.json();
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Request timed out — the server took too long to respond');
    }

    // Network error (server not running)
    if (err instanceof TypeError && err.message.includes('fetch')) {
      throw new Error('Cannot connect to server — is the backend running on localhost:8000?');
    }

    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Send a message and get the reply while it is written. Resolves once the server
 * has saved the turn. `signal` stops the reply, and the server then saves nothing.
 *
 * With fetch, because EventSource can't send a POST.
 */
export async function streamMessage(
  body: ChatRequest,
  onEvent: (event: ChatStreamEvent) => void,
  signal: AbortSignal
): Promise<ChatResponse> {
  const idle = new AbortController();
  let timeoutId = setTimeout(() => idle.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(`${API_URL}/api/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.any([signal, idle.signal]),
    });
    await checkStatus(response);

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) throw new Error('The connection was lost');
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => idle.abort(), REQUEST_TIMEOUT);

      // A chunk can end in the middle of an event, or of a letter.
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop()!;

      for (const event of events) {
        const [, type, json] = event.match(/^event: (.*)\ndata: (.*)$/)!;
        const data = JSON.parse(json);
        if (type === 'done') return data;
        if (type === 'error') throw new Error(data.detail);
        onEvent({ type, ...data });
      }
    }
  } catch (err) {
    if (idle.signal.aborted) throw new Error('The server took too long to respond');
    // fetch and the reader report every network problem as a TypeError
    if (err instanceof TypeError) throw new Error('Cannot connect to the server');
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchMessages(sessionId: string): Promise<StoredMessage[]> {
  const { messages } = await request<{ messages: StoredMessage[] }>('/api/chat/messages', {
    headers: { 'X-Session-ID': sessionId },
  });
  return messages;
}

export function fetchCancellation(sessionId: string, id: string): Promise<Cancellation> {
  return request(`/api/chat/cancellations/${encodeURIComponent(id)}`, { headers: { 'X-Session-ID': sessionId } });
}

/** The final buttons. The server refuses if `shownRefund` is no longer the refund. */
export function answerCancellation(
  sessionId: string,
  id: string,
  answer: 'confirm' | 'decline',
  shownRefund: number
): Promise<Cancellation> {
  return request(`/api/chat/cancellations/${encodeURIComponent(id)}/${answer}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Session-ID': sessionId },
    body: JSON.stringify({ expected_refund: shownRefund }),
  });
}

export async function fetchAirports(): Promise<Airport[]> {
  const { airports } = await request<{ airports: Airport[] }>('/api/booking/airports');
  return airports;
}

/** Flights that can still be booked on a date, by number or by route, with current prices. */
export async function fetchBookableFlights(
  search: { date: string } & ({ flight_number: string } | { origin: string; destination: string })
): Promise<FlightResult[]> {
  const { flights } = await request<{ flights: FlightResult[] }>(`/api/booking/flights?${new URLSearchParams(search)}`);
  return flights;
}

/** The final button of the booking page. With a session, the assistant learns about the booking. */
export function createBooking(sessionId: string | undefined, booking: NewBooking): Promise<BookingResult> {
  return request('/api/booking', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(sessionId && { 'X-Session-ID': sessionId }) },
    body: JSON.stringify(booking),
  });
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/`, {
      signal: AbortSignal.timeout(5000),
    });
    const data = await response.json();
    return data.status === 'ok';
  } catch {
    return false;
  }
}
