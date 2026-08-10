export default function Footer() {
  return (
    <footer className="bg-primary-950 border-t border-primary-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">

          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-accent-500 rounded-md flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="white"
                className="w-4 h-4"
              >
                <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
              </svg>
            </div>
            <span className="text-primary-400 text-sm font-medium">QanotSharq Airlines</span>
          </div>

          {/* Route badges */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {['TAS', 'ICN', 'PUS', 'DXB', 'IST', 'SVO', 'JFK', 'FRA'].map((code) => (
              <span
                key={code}
                className="px-2 py-0.5 bg-primary-900 text-primary-400 text-xs font-mono rounded"
              >
                {code}
              </span>
            ))}
          </div>

          {/* Info */}
          <div className="text-primary-500 text-xs text-center sm:text-right">
            <p>AI-Powered Customer Service</p>
            <p className="mt-1">© {new Date().getFullYear()} QanotSharq Airlines</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
