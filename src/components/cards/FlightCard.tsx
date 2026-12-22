import { FlightResult } from '@/lib/types';
import {
  formatFlightDate,
  formatFlightTime,
  formatPrice,
  formatStatus,
  getArrivalDayOffset,
  getStatusColor,
} from '@/lib/utils';

interface FlightCardProps {
  flight: FlightResult;
}

function getFlightDuration(departure: string, arrival: string): string {
  const dep = new Date(departure);
  const arr = new Date(arrival);
  const diff = arr.getTime() - dep.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
}

export default function FlightCard({ flight }: FlightCardProps) {
  const duration = getFlightDuration(flight.departure_time, flight.arrival_time);
  const arrivalDayOffset = getArrivalDayOffset(flight.departure_time, flight.arrival_time);

  return (
    <div className="my-3 w-[26rem] max-w-full bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="bg-primary-950 px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-accent-400">
            <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
          </svg>
          <span className="text-white font-semibold text-sm">{flight.flight_number}</span>
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusColor(flight.status)}`}>
          {formatStatus(flight.status)}
        </span>
      </div>

      {/* Route */}
      <div className="px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Departure */}
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-800">{formatFlightTime(flight.departure_time)}</p>
            <p className="text-sm font-semibold text-primary-500">{flight.origin}</p>
            <p className="text-xs text-gray-500">{flight.origin_city}</p>
          </div>

          {/* Duration line */}
          <div className="flex-1 mx-4">
            <div className="text-center">
              <p className="text-xs text-gray-400 mb-1">{duration}</p>
              <div className="relative">
                <div className="h-px bg-gray-300 w-full" />
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-primary-500 rounded-full" />
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-primary-500 rounded-full" />
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-primary-500 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white">
                  <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
                </svg>
              </div>
              <p className="text-xs text-gray-400 mt-1">Direct</p>
            </div>
          </div>

          {/* Arrival */}
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-800">
              {formatFlightTime(flight.arrival_time)}
              {arrivalDayOffset > 0 && (
                <sup className="ml-0.5 text-xs font-medium text-gray-500">+{arrivalDayOffset}</sup>
              )}
            </p>
            <p className="text-sm font-semibold text-primary-500">{flight.destination}</p>
            <p className="text-xs text-gray-500">{flight.destination_city}</p>
          </div>
        </div>

        {/* Date and Aircraft */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-500">
              📅 {formatFlightDate(flight.departure_time)}
            </span>
            {flight.aircraft && (
              <span className="text-xs text-gray-500">
                🛩️ {flight.aircraft}
              </span>
            )}
            {flight.gate && (
              <span className="text-xs text-gray-500">
                Gate {flight.gate}
              </span>
            )}
          </div>
        </div>

        {/* Prices */}
        {flight.economy_price != null && flight.business_price != null && (
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-500 mb-1">Economy</p>
              <p className="text-lg font-bold text-gray-800">{formatPrice(flight.economy_price)}</p>
              <p className="text-xs text-gray-400">{flight.economy_seats} seats</p>
            </div>
            <div className="bg-accent-50 rounded-lg p-3 text-center border border-accent-200">
              <p className="text-xs text-accent-600 mb-1">Business</p>
              <p className="text-lg font-bold text-accent-700">{formatPrice(flight.business_price)}</p>
              <p className="text-xs text-accent-500">{flight.business_seats} seats</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
