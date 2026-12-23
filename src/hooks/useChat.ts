import { useState, useCallback, useEffect, useRef } from 'react';
import { CancellationStatus, ChatMessage, StoredMessage } from '@/lib/types';
import { answerCancellation as postAnswer, ApiError, fetchMessages, sendMessage } from '@/lib/api';
import { clearSessionId, generateMessageId, getSessionId, saveSessionId } from '@/lib/utils';

interface UseChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  /** True until the stored conversation, if any, has been loaded. */
  isRestoring: boolean;
  error: string | null;
  sendUserMessage: (content: string) => Promise<void>;
  answerCancellation: (cancellationId: string, answer: 'confirm' | 'decline') => Promise<void>;
  resetChat: () => void;
}

function toChatMessage(stored: StoredMessage): ChatMessage {
  return {
    id: String(stored.id),
    role: stored.role,
    content: stored.content,
    timestamp: new Date(stored.created_at),
    toolResults: stored.tool_results.length > 0 ? stored.tool_results : undefined,
  };
}

function withStatuses(messages: ChatMessage[], statuses: Map<string, CancellationStatus>): ChatMessage[] {
  return messages.map((message) => ({
    ...message,
    toolResults: message.toolResults?.map((result) => {
      const status = statuses.get(result.data?.cancellation_id);
      return status ? { ...result, data: { ...result.data, cancellation_status: status } } : result;
    }),
  }));
}

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRestoring, setIsRestoring] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Goes up with every "New Chat", so a late reply to the old chat is ignored.
  const chatNumberRef = useRef(0);

  // The conversation lives on the server: load it after a page refresh.
  useEffect(() => {
    let isActive = true;
    const chatNumber = chatNumberRef.current;

    async function restore() {
      const sessionId = getSessionId();
      try {
        const stored = sessionId ? await fetchMessages(sessionId) : [];
        if (isActive && chatNumber === chatNumberRef.current) {
          setMessages((prev) => [...stored.map(toChatMessage), ...prev]);
        }
      } catch (err) {
        if (!isActive || chatNumber !== chatNumberRef.current) return;
        if (err instanceof ApiError && err.status === 404) {
          if (getSessionId() === sessionId) clearSessionId(); // the server doesn't know this session
        } else {
          setError(err instanceof Error ? err.message : 'Could not load the conversation');
        }
      } finally {
        if (isActive) setIsRestoring(false);
      }
    }

    restore();
    return () => { isActive = false; };
  }, []);

  const sendUserMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;
    const chatNumber = chatNumberRef.current;

    // Clear any previous error
    setError(null);

    // 1. Add user message to UI
    const userMessage: ChatMessage = {
      id: generateMessageId(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // 2. Call the API
    setIsLoading(true);

    try {
      const response = await sendMessage({ message: content.trim(), session_id: getSessionId() });
      if (chatNumber !== chatNumberRef.current) return;

      // 3. The server creates the session with the first message
      saveSessionId(response.session_id);

      // 4. Add assistant message to UI
      const assistantMessage: ChatMessage = {
        id: generateMessageId(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
        toolResults: response.tool_results.length > 0 ? response.tool_results : undefined,
      };
      setMessages((prev) => [...prev, assistantMessage]);

    } catch (err) {
      if (chatNumber !== chatNumberRef.current) return;
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);

      // Add error message as assistant message so user sees it in chat
      const errorBubble: ChatMessage = {
        id: generateMessageId(),
        role: 'assistant',
        content: `⚠️ Sorry, I encountered an error: ${errorMessage}\n\nPlease try again or check if the backend server is running.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorBubble]);
    } finally {
      if (chatNumber === chatNumberRef.current) setIsLoading(false);
    }
  }, [isLoading]);

  const answerCancellation = useCallback(async (cancellationId: string, answer: 'confirm' | 'decline') => {
    const sessionId = getSessionId();
    if (!sessionId) throw new Error('This chat has ended');

    try {
      const { status } = await postAnswer(sessionId, cancellationId, answer);
      setMessages((prev) => withStatuses(prev, new Map([[cancellationId, status]])));
    } catch (err) {
      // Refused, e.g. expired or answered in another tab: show what the server has now.
      if (err instanceof ApiError) {
        const stored = await fetchMessages(sessionId).catch(() => []);
        const statuses = new Map(stored.flatMap((m) => m.tool_results)
          .filter(({ data }) => data?.cancellation_id)
          .map(({ data }) => [data.cancellation_id, data.cancellation_status]));
        setMessages((prev) => withStatuses(prev, statuses));
      }
      throw err;
    }
  }, []);

  const resetChat = useCallback(() => {
    chatNumberRef.current += 1;
    clearSessionId();
    setMessages([]);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    messages,
    isLoading,
    isRestoring,
    error,
    sendUserMessage,
    answerCancellation,
    resetChat,
  };
}
