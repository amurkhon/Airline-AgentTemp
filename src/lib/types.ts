export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  toolsUsed?: string[];
  toolResults?: ToolResult[];
  isLoading?: boolean;
}

export interface ChatRequest {
  message: string;
  session_id: string;
  conversation_history?: ConversationMessage[];
}

export interface ChatResponse {
  response: string;
  session_id: string;
  conversation_history: ConversationMessage[];
  tool_calls_made: string[];
  tool_results: ToolResult[];
}

export interface ToolResult {
  tool: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
}

export interface ConversationMessage {
  role: string;
  content: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tool_calls?: any[];
  tool_call_id?: string;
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
    passport_no: string;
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
  total_price: number;
  booked_at: string;
}
