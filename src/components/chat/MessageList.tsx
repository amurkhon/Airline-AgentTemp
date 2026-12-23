import { useEffect, useRef } from 'react';
import { ChatMessage } from '@/lib/types';
import { AnswerCancellation } from '@/components/cards/CancellationCard';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import WelcomeMessage from './WelcomeMessage';

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  isRestoring: boolean;
  onQuickAction: (message: string) => void;
  onAnswerCancellation: AnswerCancellation;
}

export default function MessageList({
  messages, isLoading, isRestoring, onQuickAction, onAnswerCancellation,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Show welcome screen if no messages
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 overflow-y-auto chat-scrollbar">
        {!isRestoring && <WelcomeMessage onQuickAction={onQuickAction} />}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto chat-scrollbar px-4 py-6">
      <div className="max-w-4xl mx-auto">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} onAnswerCancellation={onAnswerCancellation} />
        ))}
        {isLoading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
