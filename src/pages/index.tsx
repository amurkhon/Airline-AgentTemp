import Layout from '@/components/layout/Layout';
import Link from 'next/link';

export default function Home() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-primary-950 overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-accent-500 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary-400 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-accent-500/10 border border-accent-500/20 rounded-full mb-8">
              <div className="w-2 h-2 bg-accent-400 rounded-full animate-pulse" />
              <span className="text-accent-400 text-sm font-medium">AI-Powered Assistant</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Welcome to{' '}
              <span className="text-accent-400">QanotSharq</span>
              <br />
              Airlines
            </h1>

            <p className="text-lg sm:text-xl text-primary-300 max-w-2xl mx-auto mb-10">
              Wings of the East — connecting Central Asia to the world.
              Search flights, check bookings, and get instant help from our AI assistant.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/chat"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-accent-500 hover:bg-accent-600 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-accent-500/25"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M10 2c-2.236 0-4.43.18-6.57.524C1.993 2.755 1 4.014 1 5.426v5.148c0 1.413.993 2.67 2.43 2.902 1.168.188 2.352.327 3.55.414.28.02.521.18.642.413l1.713 3.293a.75.75 0 0 0 1.33 0l1.713-3.293a.783.783 0 0 1 .642-.413 41.102 41.102 0 0 0 3.55-.414c1.437-.231 2.43-1.49 2.43-2.902V5.426c0-1.413-.993-2.67-2.43-2.902A41.289 41.289 0 0 0 10 2ZM6.75 6a.75.75 0 0 0 0 1.5h6.5a.75.75 0 0 0 0-1.5h-6.5Zm0 2.5a.75.75 0 0 0 0 1.5h3.5a.75.75 0 0 0 0-1.5h-3.5Z" clipRule="evenodd" />
                </svg>
                Chat with AI Assistant
              </Link>
            </div>

            {/* Route Network Preview */}
            <div className="mt-16 pt-12 border-t border-primary-800">
              <p className="text-primary-400 text-sm font-medium mb-6 uppercase tracking-wider">Our Route Network</p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {[
                  { code: 'TAS', city: 'Tashkent' },
                  { code: 'SKD', city: 'Samarkand' },
                  { code: 'BHK', city: 'Bukhara' },
                  { code: 'ICN', city: 'Seoul' },
                  { code: 'PUS', city: 'Busan' },
                  { code: 'DXB', city: 'Dubai' },
                  { code: 'IST', city: 'Istanbul' },
                  { code: 'SVO', city: 'Moscow' },
                  { code: 'JFK', city: 'New York' },
                  { code: 'FRA', city: 'Frankfurt' },
                ].map((airport) => (
                  <div
                    key={airport.code}
                    className="flex items-center gap-2 px-3 py-2 bg-primary-900/50 border border-primary-800 rounded-lg hover:border-accent-500/30 transition-colors"
                  >
                    <span className="text-accent-400 font-mono font-bold text-sm">{airport.code}</span>
                    <span className="text-primary-300 text-sm">{airport.city}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Features */}
            <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
              {[
                {
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-6 h-6">
                      <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z" clipRule="evenodd" />
                    </svg>
                  ),
                  title: 'Search Flights',
                  desc: 'Find available flights across our network',
                },
                {
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-6 h-6">
                      <path fillRule="evenodd" d="M15.988 3.012A2.25 2.25 0 0 1 18 5.25v6.5A2.25 2.25 0 0 1 15.75 14H13.5v-3.379a3 3 0 0 0-.879-2.121l-3.12-3.121a3 3 0 0 0-1.402-.791 2.252 2.252 0 0 1 1.913-1.576A41.03 41.03 0 0 1 15.988 3Z" clipRule="evenodd" />
                      <path d="M9.768 4.379a.75.75 0 0 1 .232.163l3.12 3.121a1.5 1.5 0 0 1 .44 1.06v3.527A2.25 2.25 0 0 1 11.31 14.5H4.25A2.25 2.25 0 0 1 2 12.25v-6.5a2.25 2.25 0 0 1 2.25-2.25h4.768a.75.75 0 0 1 .75.879Z" />
                    </svg>
                  ),
                  title: 'Check Bookings',
                  desc: 'Look up reservations with your PNR code',
                },
                {
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-6 h-6">
                      <path fillRule="evenodd" d="M10 2a6 6 0 0 0-6 6c0 1.887-.454 3.665-1.257 5.234a.75.75 0 0 0 .515 1.076 32.91 32.91 0 0 0 3.256.508 3.5 3.5 0 0 0 6.972 0 32.903 32.903 0 0 0 3.256-.508.75.75 0 0 0 .515-1.076A11.448 11.448 0 0 1 16 8a6 6 0 0 0-6-6ZM8.05 14.943a33.54 33.54 0 0 0 3.9 0 2 2 0 0 1-3.9 0Z" clipRule="evenodd" />
                    </svg>
                  ),
                  title: 'Flight Status',
                  desc: 'Real-time updates on departures and arrivals',
                },
              ].map((feature) => (
                <div key={feature.title} className="flex flex-col items-center gap-3 p-4">
                  <div className="w-12 h-12 bg-primary-900 border border-primary-800 rounded-xl flex items-center justify-center text-accent-400">
                    {feature.icon}
                  </div>
                  <h3 className="text-white font-semibold">{feature.title}</h3>
                  <p className="text-primary-400 text-sm">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
