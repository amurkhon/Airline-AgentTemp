import Layout from '@/components/layout/Layout';
import ChatContainer from '@/components/chat/ChatContainer';
import { useChat } from '@/hooks/useChat';

export default function ChatPage() {
  const {
    messages, isLoading, isRestoring, error, resetChat, sendUserMessage, answerCancellation,
  } = useChat();

  return (
    <Layout mode="chat">
      {/* Connection error banner */}
      {error && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <p className="text-red-600 text-sm">
              ⚠️ Connection issue — make sure the backend is running on localhost:8000
            </p>
            <button
              onClick={resetChat}
              className="text-red-500 hover:text-red-700 text-sm font-medium"
            >
              Reset Chat
            </button>
          </div>
        </div>
      )}

      <ChatContainer
        messages={messages}
        isLoading={isLoading}
        isRestoring={isRestoring}
        onSendMessage={sendUserMessage}
        onAnswerCancellation={answerCancellation}
        onReset={resetChat}
      />
    </Layout>
  );
}
