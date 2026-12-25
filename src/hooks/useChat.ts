import { useState, useCallback, useEffect, useRef } from 'react';
import { ChatMessage, ChatStreamEvent, StoredMessage } from '@/lib/types';
import { ApiError, fetchMessages, streamMessage } from '@/lib/api';
import { clearSessionId, generateMessageId, getSessionId, saveSessionId } from '@/lib/utils';

interface UseChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  /** True until the stored conversation, if any, has been loaded. */
  isRestoring: boolean;
  /** The stored conversation could not be loaded. */
  error: string | null;
  /** The last message got no reply. `retry` sends it again. */
  sendError: string | null;
  sendUserMessage: (content: string) => Promise<void>;
  retry: () => Promise<void>;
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

/** The assistant's message after one more event of the stream. */
function applyEvent(message: ChatMessage, event: ChatStreamEvent): ChatMessage {
  switch (event.type) {
    case 'token':
      return { ...message, content: message.content + event.text, runningTool: undefined };
    case 'tool_start':
      return { ...message, content: '', runningTool: event.tool };
    case 'tool_result':
      return {
        ...message,
        runningTool: undefined,
        toolResults: [...(message.toolResults ?? []), { tool: event.tool, data: event.data }],
      };
  }
}

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRestoring, setIsRestoring] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  // Goes up with every "New Chat", so a late reply to the old chat is ignored.
  const chatNumberRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  // Leaving the page stops the reply.
  useEffect(() => () => abortRef.current?.abort(), []);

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
    const text = content.trim();
    if (!text || isLoading) return;
    const chatNumber = chatNumberRef.current;
    const controller = new AbortController();
    abortRef.current = controller;

    const userMessage: ChatMessage = { id: generateMessageId(), role: 'user', content: text, timestamp: new Date() };
    const replyId = generateMessageId();
    const reply: ChatMessage = { id: replyId, role: 'assistant', content: '', timestamp: new Date(), isLoading: true };

    setError(null);
    setSendError(null);
    setIsLoading(true);
    setMessages((prev) => [...prev, userMessage, reply]);

    const updateReply = (update: (message: ChatMessage) => ChatMessage) =>
      setMessages((prev) => prev.map((message) => (message.id === replyId ? update(message) : message)));

    try {
      const response = await streamMessage(
        { message: text, session_id: getSessionId() },
        (event) => { if (!controller.signal.aborted) updateReply((message) => applyEvent(message, event)); },
        controller.signal
      );
      if (controller.signal.aborted) return;

      // The server creates the session with the first message
      saveSessionId(response.session_id);
      updateReply(() => ({
        id: replyId,
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
        toolResults: response.tool_results.length > 0 ? response.tool_results : undefined,
      }));
    } catch (err) {
      if (controller.signal.aborted) return;
      // The server saved nothing, so half a reply must not stay on the screen.
      setMessages((prev) => prev
        .filter((message) => message.id !== replyId)
        .map((message) => (message.id === userMessage.id ? { ...message, isFailed: true } : message)));
      setSendError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      if (chatNumber === chatNumberRef.current) setIsLoading(false);
    }
  }, [isLoading]);

  const retry = useCallback(async () => {
    const failed = messages.at(-1);
    if (!failed?.isFailed || isLoading) return;
    const chatNumber = chatNumberRef.current;
    const sessionId = getSessionId();

    // The connection may have broken after the server saved the turn. Then show that
    // reply: sending the message again would put it into the conversation twice.
    if (sessionId) {
      setIsLoading(true);
      try {
        const stored = await fetchMessages(sessionId);
        if (chatNumber !== chatNumberRef.current) return;
        const storedByUser = stored.filter((message) => message.role === 'user');
        const savedBefore = messages.filter((message) => message.role === 'user' && !message.isFailed).length;
        if (storedByUser.length > savedBefore && storedByUser.at(-1)?.content === failed.content) {
          setMessages(stored.map(toChatMessage));
          setSendError(null);
          return;
        }
      } catch (err) {
        if (chatNumber !== chatNumberRef.current) return;
        // 404: the server doesn't know the session, so nothing was saved in it.
        if (!(err instanceof ApiError && err.status === 404)) {
          setSendError(err instanceof Error ? err.message : 'An unexpected error occurred');
          return;
        }
      } finally {
        if (chatNumber === chatNumberRef.current) setIsLoading(false);
      }
    }

    setMessages((prev) => prev.filter((message) => message.id !== failed.id));
    await sendUserMessage(failed.content);
  }, [messages, isLoading, sendUserMessage]);

  const resetChat = useCallback(() => {
    chatNumberRef.current += 1;
    abortRef.current?.abort();
    clearSessionId();
    setMessages([]);
    setError(null);
    setSendError(null);
    setIsLoading(false);
  }, []);

  return {
    messages,
    isLoading,
    isRestoring,
    error,
    sendError,
    sendUserMessage,
    retry,
    resetChat,
  };
}
