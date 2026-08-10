import { ChatMessage } from '@/lib/types';
import MessageList from './MessageList';
import ChatInput from './ChatInput';

interface ChatContainerProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (message: string) => void;
}

export default function ChatContainer({ messages, isLoading, onSendMessage }: ChatContainerProps) {
  return (
    <div className="flex flex-col h-full bg-white">
      {/* Messages Area */}
      <MessageList
        messages={messages}
        isLoading={isLoading}
        onQuickAction={onSendMessage}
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
