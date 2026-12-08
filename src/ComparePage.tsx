import { ArrowRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppAppBar from './components/AppAppBar';
import Footer from './components/Footer';
import MatchupBadge from './components/compare/MatchupBadge';
import { comparisons } from './data/comparisons';
import { Container, buttonClass } from './components/ui';

export default function ComparePage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppAppBar backLink={{ to: '/', label: 'Back home' }} />
      <main className="pt-44 md:pt-48">
        <Container className="pb-12 md:pb-16">
          <p className="text-sm font-semibold text-accent mb-3">Comparisons</p>
          <h1 className="max-w-3xl text-4xl md:text-5xl font-semibold tracking-tight leading-[1.1] text-ink text-balance">
            How Factory Flow compares
          </h1>
          <p className="mt-6 max-w-2xl text-lg md:text-xl text-ink-2 leading-relaxed text-pretty">
            Honest, specific comparisons against common tools manufacturers already use.
          </p>
        </Container>

        <Container className="pb-16 md:pb-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {comparisons.map((c) => (
              <Link
                key={c.slug}
                to={`/compare/${c.slug}`}
                className="group relative rounded-2xl border border-line bg-canvas shadow-sm hover:shadow-md hover:border-line-strong transition-all p-8 flex items-center justify-center"
              >
                <MatchupBadge toolName={c.toolName} logo={c.logo} />
                <ArrowRight className="absolute top-4 right-4 w-4 h-4 text-ink-3 group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
              </Link>
            ))}
          </div>

          <div className="mt-16 md:mt-20 rounded-2xl border border-line bg-surface p-8 md:p-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-ink">Don't see your tool?</h2>
              <p className="mt-2 text-ink-2">
                Tell us what you're using and we'll look into how Factory Flow compares.
              </p>
            </div>
            <a
              href="mailto:support@factoryflow.io?subject=Compare%20Factory%20Flow%20to%20our%20tool&body=We%27re%20currently%20using%3A%20"
              className={`${buttonClass('secondary', 'md')} flex-shrink-0`}
            >
              <Mail className="w-4 h-4" />
              Request a comparison
            </a>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
