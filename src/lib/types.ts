export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  toolResults?: ToolResult[];
  /** The reply is still arriving and not saved on the server yet. */
  isLoading?: boolean;
  /** While loading: the tool that is running now. */
  runningTool?: string;
  /** The server didn't save this message; the user can send it again. */
  isFailed?: boolean;
}

export interface ChatRequest {
  message: string;
  /** Left out in the first message; the server creates the session. */
  session_id?: string;
}

export interface ChatResponse {
  response: string;
  session_id: string;
  tool_calls_made: string[];
  tool_results: ToolResult[];
}

/** Events of POST /api/chat/stream before the final `done` or `error`. */
export type ChatStreamEvent =
  | { type: 'token'; text: string }
  /** Text that came before it isn't part of the reply. */
  | { type: 'tool_start'; tool: string }
  | { type: 'tool_result'; tool: string; data: ToolResult['data'] };

export interface ToolResult {
  tool: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
}

export interface StoredMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  tool_results: ToolResult[];
}

export type CancellationStatus = 'pending' | 'cancelled' | 'kept' | 'expired';

/** request_cancellation result: nothing is cancelled until the user confirms on the page. */
export interface CancellationRequest {
  requires_confirmation: true;
  cancellation_status: CancellationStatus;
  flight: BookedFlight;
  refund_amount: number;
  expires_at: string;
  cancel_url: string;
}

/** What the cancellation page shows. */
export interface Cancellation {
  status: CancellationStatus;
  flight: BookedFlight;
  passengers: string[];
  refund_amount: number;
  expires_at: string;
}

export interface FlightResult {
  flight_number: string;
  origin: string;
  origin_city: string;
  destination: string;
  destination_city: string;
  departure_time: string;
  arrival_time: string;
  aircraft: string;
  status: string;
  // Only in search_flights results
  economy_price?: number | null;
  business_price?: number | null;
  economy_seats?: number;
  business_seats?: number;
  // Only in get_flight_status results
  gate?: string | null;
}

export interface BookedFlight {
  flight_number: string;
  origin: string;
  origin_city: string;
  destination: string;
  destination_city: string;
  departure_time: string;
  arrival_time: string;
  status: string;
}

export interface BookingDetails {
  pnr_code: string;
  status: string;
  passenger: {
    first_name: string;
    last_name: string;
  };
  /** The rest of a group booking. Missing in chats from before group bookings. */
  other_passengers?: string[];
  flight: BookedFlight;
  fare_class: string;
  seat_number: string | null;
  baggage_kg: number;
  total_price: number | null;
  booked_at: string;
}

export type FareClass = 'economy' | 'business';

/** prepare_booking result: nothing is booked until the user confirms on the page. */
export interface BookingOffer {
  flight: BookedFlight;
  passengers: number;
  fare_class: FareClass;
  total_price: number;
  booking_url: string;
}

export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
}

export interface PassengerName {
  first_name: string;
  last_name: string;
}

export interface NewBooking {
  idempotency_key: string;
  flight_number: string;
  date: string;
  fare_class: FareClass;
  passengers: PassengerName[];
  /** What the page showed. The server refuses if the price has changed. */
  expected_total: number;
}

export interface BookingResult {
  pnr_code: string;
  flight: BookedFlight;
  fare_class: FareClass;
  passengers: string[];
  total_price: number;
}
