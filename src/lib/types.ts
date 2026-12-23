export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  toolResults?: ToolResult[];
  isLoading?: boolean;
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

/** cancel_booking result: nothing is cancelled until the user presses the button. */
export interface CancellationRequest {
  requires_confirmation: true;
  cancellation_id: string;
  cancellation_status: CancellationStatus;
  expires_at: string;
  booking: BookingResult;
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

export interface BookingResult {
  pnr_code: string;
  status: string;
  passenger: {
    first_name: string;
    last_name: string;
    email: string;
  };
  flight: {
    flight_number: string;
    origin: string;
    origin_city: string;
    destination: string;
    destination_city: string;
    departure_time: string;
    arrival_time: string;
    status: string;
  };
  fare_class: string;
  seat_number: string;
  baggage_kg: number;
  total_price: number | null;
  booked_at: string;
}
