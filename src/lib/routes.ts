export interface City {
  name: string;
  lon: number;
  lat: number;
}

export const CITIES: Record<string, City> = {
  TAS: { name: 'Tashkent', lon: 69.28, lat: 41.26 },
  SKD: { name: 'Samarkand', lon: 66.98, lat: 39.7 },
  BHK: { name: 'Bukhara', lon: 64.48, lat: 39.77 },
  ICN: { name: 'Seoul', lon: 126.44, lat: 37.46 },
  PUS: { name: 'Busan', lon: 128.94, lat: 35.18 },
  DXB: { name: 'Dubai', lon: 55.36, lat: 25.25 },
  IST: { name: 'Istanbul', lon: 28.74, lat: 41.26 },
  SVO: { name: 'Moscow', lon: 37.41, lat: 55.97 },
  JFK: { name: 'New York', lon: -73.78, lat: 40.64 },
  FRA: { name: 'Frankfurt', lon: 8.57, lat: 50.03 },
};

export interface Route {
  flight: string;
  from: string;
  to: string;
  duration: string;
  days: string;
}

// Outbound routes. Keep in step with ROUTES in qanotsharq-api/app/db/seed.py.
export const ROUTES: Route[] = [
  { flight: 'QS-101', from: 'TAS', to: 'ICN', duration: '7h 30m', days: 'Daily' },
  { flight: 'QS-103', from: 'TAS', to: 'PUS', duration: '7h 45m', days: 'Mon, Wed, Fri' },
  { flight: 'QS-201', from: 'TAS', to: 'DXB', duration: '3h 30m', days: 'Daily' },
  { flight: 'QS-301', from: 'TAS', to: 'IST', duration: '5h', days: 'Daily' },
  { flight: 'QS-401', from: 'SKD', to: 'DXB', duration: '3h 45m', days: 'Tue, Thu, Sat' },
  { flight: 'QS-501', from: 'BHK', to: 'IST', duration: '5h 15m', days: 'Mon, Fri' },
  { flight: 'QS-601', from: 'TAS', to: 'SVO', duration: '3h 15m', days: 'Daily' },
  { flight: 'QS-701', from: 'TAS', to: 'JFK', duration: '13h', days: 'Wed, Sun' },
  { flight: 'QS-801', from: 'TAS', to: 'FRA', duration: '6h 30m', days: 'Tue, Thu, Sat' },
];
