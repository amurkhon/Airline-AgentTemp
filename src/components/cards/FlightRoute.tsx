import Plane from '@/components/brand/Plane';
import { formatFlightTime, getArrivalDayOffset, getFlightDuration } from '@/lib/utils';

interface FlightRouteProps {
  flight: {
    origin: string;
    origin_city: string;
    destination: string;
    destination_city: string;
    departure_time: string;
    arrival_time: string;
  };
}

export default function FlightRoute({ flight }: FlightRouteProps) {
  const arrivalDayOffset = getArrivalDayOffset(flight.departure_time, flight.arrival_time);

  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-2xl font-bold tracking-tight tabular-nums">{formatFlightTime(flight.departure_time)}</p>
        <p className="font-semibold text-primary-500">{flight.origin}</p>
        <p className="text-xs text-muted">{flight.origin_city}</p>
      </div>

      <div className="flex-1 mx-3 text-center text-xs text-muted">
        <svg viewBox="0 0 120 38" className="w-full max-w-40 mx-auto overflow-visible" aria-hidden="true">
          <path d="M4 32 Q60 -8 116 32" className="fill-none stroke-primary-300" strokeWidth="1.5" strokeDasharray="1 4" strokeLinecap="round" />
          <circle cx="4" cy="32" r="2.5" className="fill-primary-500" />
          <circle cx="116" cy="32" r="2.5" className="fill-accent-500" />
          <g className="route-plane text-ink">
            <Plane size={22} />
          </g>
        </svg>
        <p className="-mt-1">{getFlightDuration(flight.departure_time, flight.arrival_time)}, direct</p>
      </div>

      <div className="text-right">
        <p className="text-2xl font-bold tracking-tight tabular-nums">
          {formatFlightTime(flight.arrival_time)}
          {arrivalDayOffset > 0 && (
            <sup className="ml-0.5 text-xs font-medium text-muted">+{arrivalDayOffset}</sup>
          )}
        </p>
        <p className="font-semibold text-primary-500">{flight.destination}</p>
        <p className="text-xs text-muted">{flight.destination_city}</p>
      </div>
    </div>
  );
}
