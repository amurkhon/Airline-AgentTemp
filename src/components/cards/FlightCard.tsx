import { FlightResult } from '@/lib/types';
import { formatFlightDate, formatPrice } from '@/lib/utils';
import CardDetails from './CardDetails';
import CardHeader from './CardHeader';
import FlightRoute from './FlightRoute';

interface FlightCardProps {
  flight: FlightResult;
}

export default function FlightCard({ flight }: FlightCardProps) {
  return (
    <div className="group my-3 w-[26rem] max-w-full bg-surface border border-line rounded-2xl overflow-hidden">
      <CardHeader label="Flight" title={flight.flight_number} status={flight.status} />

      <div className="p-4">
        <FlightRoute flight={flight} />
        <CardDetails
          items={[
            ['Date', formatFlightDate(flight.departure_time)],
            ['Aircraft', flight.aircraft],
            ['Gate', flight.gate],
          ]}
        />
      </div>

      {flight.economy_price != null && flight.business_price != null && (
        <div className="relative grid grid-cols-2 border-t-2 border-dashed border-line">
          {/* Boarding pass notches */}
          <span className="absolute -left-2.5 -top-2.5 w-5 h-5 rounded-full bg-cabin" />
          <span className="absolute -right-2.5 -top-2.5 w-5 h-5 rounded-full bg-cabin" />
          <div className="p-4">
            <p className="text-xs text-muted">Economy</p>
            <p className="text-lg font-semibold tabular-nums">{formatPrice(flight.economy_price)}</p>
            <p className="text-xs text-muted">{flight.economy_seats} seats</p>
          </div>
          <div className="p-4 border-l border-line">
            <p className="text-xs text-muted">Business</p>
            <p className="text-lg font-semibold tabular-nums">{formatPrice(flight.business_price)}</p>
            <p className="text-xs text-muted">{flight.business_seats} seats</p>
          </div>
        </div>
      )}
    </div>
  );
}
