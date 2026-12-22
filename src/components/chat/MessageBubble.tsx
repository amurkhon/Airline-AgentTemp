import { ChatMessage, FlightResult, ToolResult } from '@/lib/types';
import { formatTime } from '@/lib/utils';
import FlightCard from '@/components/cards/FlightCard';
import FlightList from '@/components/cards/FlightList';

interface MessageBubbleProps {
  message: ChatMessage;
}

function renderToolCards(toolResults: ToolResult[]) {
  return toolResults.map((result, index) => {
    switch (result.tool) {
      case 'search_flights': {
        const flights: FlightResult[] = result.data?.flights ?? [];
        if (flights.length === 0) return null;
        // A single departure gets the full card; several are shown as a plain list.
        return flights.length === 1
          ? <FlightCard key={`flight-${index}`} flight={flights[0]} />
          : <FlightList key={`flight-${index}`} flights={flights} />;
      }

      case 'get_flight_status':
        // "Not found" and error results have no flight_number.
        return result.data?.flight_number
          ? <FlightCard key={`status-${index}`} flight={result.data} />
          : null;

      default:
        return null;
    }
  });
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  // Flight cards and lists need the full width on phones.
  const mobileWidth = message.toolResults ? 'max-w-full' : 'max-w-[80%]';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`flex gap-3 ${mobileWidth} sm:max-w-[70%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>

        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold ${
          isUser ? 'bg-primary-500' : 'bg-accent-500'
        }`}>
          {isUser ? (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 0 0-13.074.003Z" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
              <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
            </svg>
          )}
        </div>

        {/* Message Content — min-w-0 lets cards shrink on narrow screens */}
        <div className="min-w-0">
          {/* Name label */}
          <p className={`text-xs font-medium mb-1 ${isUser ? 'text-right text-gray-500' : 'text-left text-accent-600'}`}>
            {isUser ? 'You' : 'QanotSharq Assistant'}
          </p>

          {/* Bubble */}
          <div className={`px-4 py-3 rounded-2xl ${
            isUser
              ? 'bg-primary-500 text-white rounded-br-md'
              : 'bg-chat-assistant text-gray-800 rounded-bl-md border border-gray-200'
          }`}>
            {/* Render message content with line breaks */}
            <div className="text-sm leading-relaxed whitespace-pre-wrap">
              {message.content}
            </div>
          </div>

          {/* Rich Cards — only for assistant messages with tool results */}
          {!isUser && message.toolResults && message.toolResults.length > 0 && (
            <div className="mt-2">
              {renderToolCards(message.toolResults)}
            </div>
          )}

          {/* Timestamp and tool info */}
          <div className={`flex items-center gap-2 mt-1 ${isUser ? 'justify-end' : 'justify-start'}`}>
            <span className="text-xs text-gray-400">
              {formatTime(message.timestamp.toISOString())}
            </span>
            {message.toolsUsed && message.toolsUsed.length > 0 && (
              <div className="flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3 text-gray-400">
                  <path fillRule="evenodd" d="M11.5 8a3.5 3.5 0 0 0-7 0 3.5 3.5 0 0 0 7 0ZM9 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" clipRule="evenodd" />
                </svg>
                {message.toolsUsed.map((tool) => (
                  <span key={tool} className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded font-mono">
                    {tool}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
