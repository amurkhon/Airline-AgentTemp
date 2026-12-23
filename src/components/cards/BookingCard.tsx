import { ReactNode } from 'react';
import { BookingResult } from '@/lib/types';
import { formatFlightDate, formatPrice, formatStatus } from '@/lib/utils';
import CardDetails from './CardDetails';
import CardHeader from './CardHeader';
import FlightRoute from './FlightRoute';

interface BookingCardProps {
  booking: BookingResult;
  /** Shown below the details, e.g. buttons. */
  children?: ReactNode;
}

export default function BookingCard({ booking, children }: BookingCardProps) {
  const { flight, passenger } = booking;

  return (
    <div className="group my-3 w-[26rem] max-w-full bg-surface border border-line rounded-2xl overflow-hidden">
      <CardHeader label="Booking" title={booking.pnr_code} status={booking.status} />

      <div className="p-4">
        <FlightRoute flight={flight} />
        <CardDetails
          items={[
            ['Passenger', `${passenger.first_name} ${passenger.last_name}`],
            ['Flight', flight.flight_number],
            ['Date', formatFlightDate(flight.departure_time)],
            ['Seat', booking.seat_number],
            ['Class', booking.fare_class && formatStatus(booking.fare_class)],
            ['Baggage', booking.baggage_kg != null ? `${booking.baggage_kg} kg` : null],
            ['Total', booking.total_price != null ? formatPrice(booking.total_price) : null],
          ]}
        />
        {children}
      </div>
    </div>
  );
}
