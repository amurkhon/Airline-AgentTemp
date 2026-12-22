import { BookingResult, ChatMessage, FlightResult, ToolResult } from '@/lib/types';
import { formatTime } from '@/lib/utils';
import FlightCard from '@/components/cards/FlightCard';
import FlightList from '@/components/cards/FlightList';
import BookingCard from '@/components/cards/BookingCard';
import BrandMark from '@/components/brand/BrandMark';

interface MessageBubbleProps {
  message: ChatMessage;
}

// A booking looked up and cancelled in the same turn was fetched before the
// cancellation, so its own status is out of date.
function withCancellation(booking: BookingResult, toolResults: ToolResult[]): BookingResult {
  const cancelled = toolResults.some(
    ({ tool, data }) => tool === 'cancel_booking' && data?.success && data.pnr_code === booking.pnr_code
  );
  return cancelled ? { ...booking, status: 'cancelled' } : booking;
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

      case 'get_booking':
        // "Not found" and error results have no pnr_code.
        return result.data?.pnr_code
          ? <BookingCard key={`booking-${index}`} booking={withCancellation(result.data, toolResults)} />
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
