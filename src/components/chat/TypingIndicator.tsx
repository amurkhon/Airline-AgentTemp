import Plane from '@/components/brand/Plane';
import BrandMark from '@/components/brand/BrandMark';

export default function TypingIndicator() {
  return (
    <div className="message-in flex gap-3 mb-6" role="status">
      <BrandMark size={42} />
      <div className="flex items-center gap-3 bg-surface border border-line rounded-2xl rounded-bl-md px-4 py-3">
        <svg width="96" height="20" viewBox="0 0 96 20" aria-hidden="true">
          <path d="M4 10 H92" className="stroke-primary-200" strokeWidth="2" strokeDasharray="0.1 7" strokeLinecap="round" />
          <g className="taxi-plane">
            <g transform="translate(10 10)" className="text-accent-600">
              <Plane size={20} />
            </g>
          </g>
        </svg>
        <span className="text-xs text-muted">Searching for information...</span>
      </div>
    </div>
  );
}
