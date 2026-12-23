import { ChatRequest, ChatResponse, StoredMessage } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const REQUEST_TIMEOUT = 30000; // 30 seconds — agent with tool calls can take time

/** The server answered with an error status. `detail` is written for the user. */
export class ApiError extends Error {
  constructor(public status: number, public detail: string) {
    super(detail);
  }
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      // For a 422 FastAPI sends a list of field errors, not a sentence.
      const detail = typeof body?.detail === 'string' ? body.detail : 'Invalid request — please check your message';
      throw new ApiError(response.status, detail);
    }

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

export function sendMessage(body: ChatRequest): Promise<ChatResponse> {
  return request('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function fetchMessages(sessionId: string): Promise<StoredMessage[]> {
  const { messages } = await request<{ messages: StoredMessage[] }>('/api/chat/messages', {
    headers: { 'X-Session-ID': sessionId },
  });
  return messages;
}

/** Press a button on a cancellation request. Only "confirm" cancels the booking. */
export function answerCancellation(
  sessionId: string,
  cancellationId: string,
  answer: 'confirm' | 'decline'
): Promise<{ status: 'cancelled' | 'kept' }> {
  return request(`/api/chat/cancellations/${cancellationId}/${answer}`, {
    method: 'POST',
    headers: { 'X-Session-ID': sessionId },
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
