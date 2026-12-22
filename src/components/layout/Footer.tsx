import BrandMark from '@/components/brand/BrandMark';

export default function Footer() {
  return (
    <footer className="bg-primary-950 text-primary-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandMark size={40} className="text-white" />
          <span className="font-bold text-white">QanotSharq Airlines</span>
        </div>
        <p className="text-sm">© {new Date().getFullYear()} QanotSharq Airlines. AI-powered customer service.</p>
      </div>
    </footer>
  );
}
