import { ChatMessage, FlightResult, ToolResult } from '@/lib/types';
import { formatTime } from '@/lib/utils';
import FlightCard from '@/components/cards/FlightCard';
import FlightList from '@/components/cards/FlightList';
import BookingCard from '@/components/cards/BookingCard';
import BookingLinkCard from '@/components/cards/BookingLinkCard';
import CancellationCard from '@/components/cards/CancellationCard';
import BrandMark from '@/components/brand/BrandMark';
import TypingIndicator from './TypingIndicator';

interface MessageBubbleProps {
  message: ChatMessage;
}

function renderToolCards(toolResults: ToolResult[], isLoading = false) {
  // One card for a cancellation: the lookup before it would later still say "Confirmed".
  const hasCancellationCard = toolResults.some(
    ({ tool, data }) => tool === 'request_cancellation' && data?.requires_confirmation
  );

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

      case 'get_booking':
        // "Not found" and error results have no pnr_code.
        return result.data?.pnr_code && !hasCancellationCard
          ? <BookingCard key={`booking-${index}`} booking={result.data} />
          : null;

      case 'prepare_booking':
        // Missing details or a full flight have only an error.
        // While loading nothing is saved, and opening the page would stop the reply.
        return result.data?.booking_url && !isLoading
          ? <BookingLinkCard key={`offer-${index}`} offer={result.data} />
          : null;

      case 'request_cancellation':
        // A booking that can't be cancelled has only an error.
        return result.data?.requires_confirmation && !isLoading
          ? <CancellationCard key={`cancellation-${index}`} request={result.data} />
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
    <div className={`message-in flex ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex gap-3 ${mobileWidth} sm:max-w-[70%]`}>

        {!isUser && <BrandMark size={42} />}

        {/* Message Content — min-w-0 lets cards shrink on narrow screens */}
        <div className="min-w-0">
          {/* Bubble */}
          <div className={`px-4 py-3 rounded-2xl ${
            isUser
              ? 'bg-primary-700 text-white rounded-br-md'
              : 'bg-surface rounded-bl-md border border-line'
          }`}>
            {/* Render message content with line breaks */}
            {message.isLoading && !message.content ? (
              <TypingIndicator tool={message.runningTool} />
            ) : (
              <div className="text-sm leading-relaxed whitespace-pre-wrap">
                {message.content}
              </div>
            )}
          </div>

          {/* Rich Cards — only for assistant messages with tool results */}
          {!isUser && message.toolResults && message.toolResults.length > 0 && (
            <div className="mt-2">
              {renderToolCards(message.toolResults, message.isLoading)}
            </div>
          )}

          {/* Timestamp */}
          <div className={`flex items-center mt-1 ${isUser ? 'justify-end' : 'justify-start'}`}>
            <span className="text-xs text-muted">
              {formatTime(message.timestamp.toISOString())}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
