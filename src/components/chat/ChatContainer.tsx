import { ChatMessage } from '@/lib/types';
import { AnswerCancellation } from '@/components/cards/CancellationCard';
import MessageList from './MessageList';
import ChatInput from './ChatInput';

interface ChatContainerProps {
  messages: ChatMessage[];
  isLoading: boolean;
  isRestoring: boolean;
  onSendMessage: (message: string) => void;
  onAnswerCancellation: AnswerCancellation;
  onReset?: () => void;
}

export default function ChatContainer({
  messages, isLoading, isRestoring, onSendMessage, onAnswerCancellation, onReset,
}: ChatContainerProps) {
  return (
    <div className="flex flex-col h-full bg-cabin">
      {/* Chat toolbar — only show when conversation has started */}
      {messages.length > 0 && (
        <div className="flex items-center justify-between px-4 py-2 border-b border-line bg-cabin">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            <span className="text-xs text-muted">Connected to QanotSharq AI</span>
          </div>
          {onReset && (
            <button
              onClick={onReset}
              className="flex items-center gap-1 text-xs font-medium text-primary-600 transition-colors px-3 py-2 rounded-lg hover:bg-ink/10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3">
                <path fillRule="evenodd" d="M13.836 2.477a.75.75 0 0 1 .75.75v3.182a.75.75 0 0 1-.75.75h-3.182a.75.75 0 0 1 0-1.5h1.37l-.84-.841a4.5 4.5 0 0 0-7.08.932.75.75 0 0 1-1.3-.75 6 6 0 0 1 9.44-1.242l.842.84V3.227a.75.75 0 0 1 .75-.75Zm-.911 7.5A.75.75 0 0 1 13.199 11a6 6 0 0 1-9.44 1.241l-.84-.84v1.371a.75.75 0 0 1-1.5 0V9.591a.75.75 0 0 1 .75-.75H5.35a.75.75 0 0 1 0 1.5H3.98l.841.841a4.5 4.5 0 0 0 7.08-.932.75.75 0 0 1 1.025-.273Z" clipRule="evenodd" />
              </svg>
              New Chat
            </button>
          )}
        </div>
      )}

      {/* Messages Area */}
      <MessageList
        messages={messages}
        isLoading={isLoading}
        isRestoring={isRestoring}
        onQuickAction={onSendMessage}
        onAnswerCancellation={onAnswerCancellation}
      />

      {/* Input Area */}
      <ChatInput
        onSend={onSendMessage}
        disabled={isLoading}
        placeholder={
          isLoading
            ? 'Waiting for response...'
            : 'Ask about flights, bookings, or flight status...'
        }
      />
    </div>
  );
}
