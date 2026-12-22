import SkyCanvas from '@/components/sky/SkyCanvas';

interface WelcomeMessageProps {
  onQuickAction: (message: string) => void;
}

export default function WelcomeMessage({ onQuickAction }: WelcomeMessageProps) {
  const quickActions = [
    {
      label: 'Search flights',
      message: 'Find flights from Tashkent to Seoul tomorrow',
    },
    {
      label: 'Check a booking',
      message: 'I want to check my booking status',
    },
    {
      label: 'Flight status',
      message: 'What is the status of flight QS-101?',
    },
    {
      label: "O'zbekcha",
      message: 'Assalomu alaykum! Toshkentdan Dubayga parvozlar bormi?',
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-full px-4 py-10">
      <div className="relative shrink-0 w-24 h-32 mt-6 mb-5 rounded-[3.2rem] sky-bezel">
        <SkyCanvas className="absolute inset-0 w-full h-full rounded-[inherit]" />
        <div className="sky-depth absolute inset-0 rounded-[inherit]" />
      </div>

      <h1 className="mt-9 text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-center">Where are you flying?</h1>
      <p className="mt-3 text-muted text-center max-w-md">
        I can search flights, check bookings and look up flight status.
        Write in English, O&apos;zbek, 한국어 or Русский.
      </p>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
        {quickActions.map((action) => (
          <button
            key={action.label}
            onClick={() => onQuickAction(action.message)}
            className="flex flex-col justify-start px-4 py-3 rounded-xl border border-line bg-surface hover:border-ink transition-colors text-left"
          >
            <span className="block font-semibold">{action.label}</span>
            <span className="block mt-0.5 text-sm text-muted">{action.message}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
