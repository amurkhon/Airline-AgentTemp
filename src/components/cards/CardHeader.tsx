import { useEffect, useState } from 'react';
import SplitFlap from '@/components/brand/SplitFlap';
import { formatStatus, getStatusColor } from '@/lib/utils';

interface CardHeaderProps {
  label: string;
  title: string;
  status: string;
}

export default function CardHeader({ label, title, status }: CardHeaderProps) {
  // Start blank so the title flips into place when the card appears.
  const [text, setText] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setText(title), 150);
    return () => clearTimeout(timer);
  }, [title]);

  return (
    <div className="bg-primary-900 px-4 py-3 flex items-center justify-between gap-3 text-white">
      <p>
        <span className="block mb-1 text-xs text-primary-200">{label}</span>
        <SplitFlap text={text} length={title.length} className="text-sm" cellClassName="bg-primary-700 text-white" />
      </p>
      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${getStatusColor(status)}`}>
        {formatStatus(status)}
      </span>
    </div>
  );
}
