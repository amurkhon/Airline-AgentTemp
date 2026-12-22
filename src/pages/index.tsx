import Link from 'next/link';
import RouteExplorer from '@/components/home/RouteExplorer';
import SkyHero from '@/components/home/SkyHero';
import Layout from '@/components/layout/Layout';

const QUESTIONS = [
  { title: 'Search flights', example: 'Find flights from Tashkent to Seoul tomorrow' },
  { title: 'Check a booking', example: 'I want to check my booking status' },
  { title: 'Follow a flight', example: 'What is the status of flight QS-101?' },
];

export default function Home() {
  return (
    <Layout>
      <SkyHero />
      <RouteExplorer />

      {/* Assistant */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 grid lg:grid-cols-[1fr_1.15fr] gap-12">
        <div>
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-[-0.035em] text-balance">
            Ask, and it&apos;s handled
          </h2>
          <p className="mt-5 text-lg text-muted max-w-md">
            The assistant answers in English, O&apos;zbek, 한국어 and Русский.
          </p>
          <Link
            href="/chat"
            className="mt-8 inline-flex px-7 py-4 rounded-full bg-ink hover:bg-primary-700 text-white font-semibold transition-colors"
          >
            Open the assistant
          </Link>
        </div>
        <dl className="border-t border-ink/20">
          {QUESTIONS.map(({ title, example }) => (
            <div key={title} className="py-6 border-b border-ink/20">
              <dt className="text-muted">{title}</dt>
              <dd className="mt-1 text-xl sm:text-2xl font-semibold tracking-tight text-balance">{example}</dd>
            </div>
          ))}
        </dl>
      </section>
    </Layout>
  );
}
