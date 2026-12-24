import { useEffect, useRef } from 'react';
import { ChatMessage } from '@/lib/types';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import WelcomeMessage from './WelcomeMessage';

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  isRestoring: boolean;
  onQuickAction: (message: string) => void;
}

export default function MessageList({ messages, isLoading, isRestoring, onQuickAction }: MessageListProps) {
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

  // `relative` keeps the cards' sr-only text (position: absolute) inside this scroll area.
  // Without it the text makes the whole page taller, and scrolling moves the input up.
  return (
    <div ref={containerRef} className="relative flex-1 overflow-y-auto chat-scrollbar px-4 py-6">
      <div className="max-w-4xl mx-auto">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isLoading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
