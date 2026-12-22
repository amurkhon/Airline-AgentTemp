import { FlightResult } from '@/lib/types';
import {
  formatFlightDate,
  formatFlightTime,
  formatPrice,
  formatStatus,
  getArrivalDayOffset,
  getStatusColor,
} from '@/lib/utils';

interface FlightListProps {
  flights: FlightResult[]; // from one search, so all on the same route
}

export default function FlightList({ flights }: FlightListProps) {
  if (flights.length === 0) return null;

  return (
    <div className="my-3 w-[32rem] max-w-full bg-white border border-gray-200 rounded-xl overflow-hidden text-sm">
      <div className="flex items-center justify-between gap-3 px-4 py-2 bg-gray-50 border-b border-gray-200">
        <p className="font-semibold text-primary-500">
          {flights[0].origin} → {flights[0].destination}
          <span className="ml-2 text-xs font-normal text-gray-500">{flights.length} flights</span>
        </p>
        <p className="text-xs text-gray-500">Economy</p>
      </div>

      <ul className="divide-y divide-gray-100">
        {flights.map((flight) => {
          const arrivalDayOffset = getArrivalDayOffset(flight.departure_time, flight.arrival_time);

          return (
            <li
              key={`${flight.flight_number}-${flight.departure_time}`}
              className="flex items-center justify-between gap-3 px-4 py-2"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
                <span className="sm:w-24 font-medium text-gray-800">
                  {formatFlightDate(flight.departure_time)}
                </span>
                <span className="text-xs sm:text-sm text-gray-500 tabular-nums whitespace-nowrap">
                  {flight.flight_number} · {formatFlightTime(flight.departure_time)} → {formatFlightTime(flight.arrival_time)}
                  {arrivalDayOffset > 0 && <sup className="ml-0.5">+{arrivalDayOffset}</sup>}
                </span>
              </div>

              <div className="flex flex-col-reverse items-end sm:flex-row sm:items-center gap-x-3">
                {flight.status !== 'scheduled' && (
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusColor(flight.status)}`}>
                    {formatStatus(flight.status)}
                  </span>
                )}
                {flight.economy_price != null && (
                  <span className="font-semibold text-gray-800 tabular-nums">
                    {formatPrice(flight.economy_price)}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
