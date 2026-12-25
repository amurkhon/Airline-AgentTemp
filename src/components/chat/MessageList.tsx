import { UIEvent, useEffect, useRef } from 'react';
import { ChatMessage } from '@/lib/types';
import MessageBubble from './MessageBubble';
import WelcomeMessage from './WelcomeMessage';

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  isRestoring: boolean;
  sendError: string | null;
  onRetry: () => void;
  onQuickAction: (message: string) => void;
}

export default function MessageList({
  messages, isLoading, isRestoring, sendError, onRetry, onQuickAction,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  // False after the user scrolls up, so that a growing reply doesn't pull them back down.
  const followRef = useRef(true);
  const lastTopRef = useRef(0);

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    if (scrollHeight - scrollTop - clientHeight < 40) followRef.current = true;
    else if (scrollTop < lastTopRef.current) followRef.current = false;
    lastTopRef.current = scrollTop;
  };

  // A new message always scrolls to the bottom
  useEffect(() => {
    followRef.current = true;
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sendError]);

  // Pieces of a reply come faster than a smooth scroll ends
  useEffect(() => {
    if (followRef.current) bottomRef.current?.scrollIntoView({ behavior: isLoading ? 'instant' : 'smooth' });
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
    <div onScroll={handleScroll} className="relative flex-1 overflow-y-auto chat-scrollbar px-4 py-6">
      <div className="max-w-4xl mx-auto">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {sendError && (
          <div role="alert" className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 mb-6">
            <p className="text-sm text-red-700">{sendError}</p>
            <button
              onClick={onRetry}
              disabled={isLoading}
              className="inline-flex items-center min-h-11 px-4 rounded-xl bg-ink hover:bg-primary-900 disabled:opacity-50 text-white text-sm font-medium transition-colors"
            >
              Try again
            </button>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
