interface WelcomeMessageProps {
  onQuickAction: (message: string) => void;
}

export default function WelcomeMessage({ onQuickAction }: WelcomeMessageProps) {
  const quickActions = [
    {
      label: '✈️ Search Flights',
      message: 'Find flights from Tashkent to Seoul tomorrow',
      color: 'bg-blue-50 border-blue-200 hover:bg-blue-100 text-blue-700',
    },
    {
      label: '📋 Check Booking',
      message: 'I want to check my booking status',
      color: 'bg-amber-50 border-amber-200 hover:bg-amber-100 text-amber-700',
    },
    {
      label: '🛫 Flight Status',
      message: 'What is the status of flight QS-101?',
      color: 'bg-green-50 border-green-200 hover:bg-green-100 text-green-700',
    },
    {
      label: "🌐 O'zbekcha",
      message: 'Assalomu alaykum! Toshkentdan Dubayga parvozlar bormi?',
      color: 'bg-purple-50 border-purple-200 hover:bg-purple-100 text-purple-700',
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full px-4 py-12">
      {/* Logo */}
      <div className="w-16 h-16 bg-accent-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-accent-500/20">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-8 h-8">
          <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
        </svg>
      </div>

      {/* Title */}
      <h2 className="text-2xl font-bold text-gray-800 mb-2">QanotSharq AI Assistant</h2>
      <p className="text-gray-500 text-center max-w-md mb-8">
        Welcome! I can help you search flights, check bookings, and get flight status updates.
        I speak English, O&apos;zbek, 한국어, and Русский.
      </p>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
        {quickActions.map((action) => (
          <button
            key={action.label}
            onClick={() => onQuickAction(action.message)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-colors text-left ${action.color}`}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}
