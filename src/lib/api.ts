import { ChatRequest, ChatResponse } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const REQUEST_TIMEOUT = 30000; // 30 seconds — agent with tool calls can take time

export async function sendMessage(request: ChatRequest): Promise<ChatResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      if (response.status === 422) {
        throw new Error('Invalid request — please check your message');
      }
      if (response.status === 500) {
        throw new Error('Server error — the AI agent encountered an issue');
      }
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(`Request failed (${response.status}): ${errorText}`);
    }

    return response.json();
  } catch (err) {
    clearTimeout(timeoutId);

    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Request timed out — the server took too long to respond');
    }

    // Network error (server not running)
    if (err instanceof TypeError && err.message.includes('fetch')) {
      throw new Error('Cannot connect to server — is the backend running on localhost:8000?');
    }

    throw err;
  }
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
