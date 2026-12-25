import Plane from '@/components/brand/Plane';

const TOOL_LABELS: Record<string, string> = {
  search_flights: 'Searching flights…',
  get_flight_status: 'Checking the flight status…',
  get_booking: 'Finding your booking…',
  get_passenger_bookings: 'Loading your bookings…',
  prepare_booking: 'Checking seats and the price…',
  request_cancellation: 'Preparing the cancellation…',
  search_policies: 'Checking our policies…',
};

/** Shown in the assistant's bubble until the first words arrive. */
export default function TypingIndicator({ tool }: { tool?: string }) {
  return (
    <div className="flex items-center gap-3" role="status">
      <svg width="96" height="20" viewBox="0 0 96 20" aria-hidden="true">
        <path d="M4 10 H92" className="stroke-primary-200" strokeWidth="2" strokeDasharray="0.1 7" strokeLinecap="round" />
        <g className="taxi-plane">
          <g transform="translate(10 10)" className="text-accent-600">
            <Plane size={20} />
          </g>
        </g>
      </svg>
      <span className="text-xs text-muted">{(tool && TOOL_LABELS[tool]) || 'Thinking…'}</span>
    </div>
  );
}
