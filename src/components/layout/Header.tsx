import BrandMark from '@/components/brand/BrandMark';
import Link from 'next/link';
import { useRouter } from 'next/router';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/chat', label: 'AI Assistant' },
];

/** On the home page the header lies on the cabin wall, over the hero. */
export default function Header({ overlay = false }: { overlay?: boolean }) {
  const router = useRouter();

  return (
    <header className={overlay ? 'absolute inset-x-0 top-0 z-10' : 'bg-surface border-b border-line'}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 h-16">
        <Link href="/" className="flex items-center gap-3 rounded-lg">
          <BrandMark size={42} />
          <span className="text-lg font-extrabold tracking-tight">QanotSharq</span>
        </Link>

        <nav className="flex items-center gap-1">
          {LINKS.map(({ href, label }) => {
            const active = router.pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`px-3 sm:px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  active ? 'bg-ink text-white' : 'hover:bg-ink/10'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
