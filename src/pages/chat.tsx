import { useState } from 'react';
import Layout from '@/components/layout/Layout';
import ChatContainer from '@/components/chat/ChatContainer';
import { ChatMessage } from '@/lib/types';
import { generateMessageId } from '@/lib/utils';

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = (content: string) => {
    // Add user message
    const userMessage: ChatMessage = {
      id: generateMessageId(),
      role: 'user',
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // Simulate assistant response
    setIsLoading(true);
    setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: generateMessageId(),
        role: 'assistant',
        content: `This is a test response to: "${content}"\n\nThe real AI agent will be connected in Step 4.`,
        timestamp: new Date(),
        toolsUsed: ['search_flights'],
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <Layout mode="chat">
      <ChatContainer
        messages={messages}
        isLoading={isLoading}
        onSendMessage={handleSendMessage}
      />
    </Layout>
  );
}
