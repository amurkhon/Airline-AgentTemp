import BrandMark from '@/components/brand/BrandMark';

export default function Footer() {
  return (
    <footer className="bg-primary-950 text-primary-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandMark size={40} className="text-white" />
          <span className="font-bold text-white">QanotSharq Airlines</span>
        </div>
        <div className="text-sm sm:text-right">
          <p className="text-sm">© {new Date().getFullYear()} QanotSharq Airlines. AI-powered customer service.</p>
          {/* Required by the model's licence */}
          <p className="mt-1 text-xs text-primary-300">
            3D aircraft based on{' '}
            <a className="underline" href="https://sketchfab.com/3d-models/boeing-787-da562eeb72dc42b7b6b929ad2708ec4e">
              “Boeing 787” by Twardun
            </a>
            ,{' '}
            <a className="underline" href="https://creativecommons.org/licenses/by/4.0/">
              CC BY 4.0
            </a>
            , repainted
          </p>
        </div>
      </div>
    </footer>
  );
}
