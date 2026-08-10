import { useState, useCallback, useRef } from 'react';
import { ChatMessage, ConversationMessage } from '@/lib/types';
import { sendMessage } from '@/lib/api';
import { getSessionId, resetSession, generateMessageId } from '@/lib/utils';

interface UseChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sessionId: string;
  sendUserMessage: (content: string) => Promise<void>;
  resetChat: () => void;
  clearError: () => void;
}

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string>(() => getSessionId());

  // Store conversation history in OpenAI format (for API calls)
  // This is separate from ChatMessage[] which is for UI display
  const conversationHistoryRef = useRef<ConversationMessage[]>([]);

  const sendUserMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;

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
      const response = await sendMessage({
        message: content.trim(),
        session_id: sessionId,
        conversation_history: conversationHistoryRef.current.length > 0
          ? conversationHistoryRef.current
          : undefined,
      });

      // 3. Update conversation history from API response
      conversationHistoryRef.current = response.conversation_history;

      // 4. Add assistant message to UI
      const assistantMessage: ChatMessage = {
        id: generateMessageId(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
        toolsUsed: response.tool_calls_made.length > 0 ? response.tool_calls_made : undefined,
        toolResults: response.tool_results.length > 0 ? response.tool_results : undefined,
      };
      setMessages((prev) => [...prev, assistantMessage]);

    } catch (err) {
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
      setIsLoading(false);
    }
  }, [isLoading, sessionId]);

  const resetChat = useCallback(() => {
    setMessages([]);
    setError(null);
    setIsLoading(false);
    conversationHistoryRef.current = [];
    const newSessionId = resetSession();
    setSessionId(newSessionId);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sessionId,
    sendUserMessage,
    resetChat,
    clearError,
  };
}
