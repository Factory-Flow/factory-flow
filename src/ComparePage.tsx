import { ArrowLeft, ArrowRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppAppBar from './components/AppAppBar';
import Footer from './components/Footer';
import MatchupBadge from './components/compare/MatchupBadge';
import { comparisons } from './data/comparisons';
import { Container, buttonClass } from './components/ui';

export default function ComparePage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppAppBar />
      <main className="pt-28 md:pt-32">
        <Container className="pb-16 md:pb-20">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 hover:text-ink transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Back home
          </Link>

          <div className="text-center max-w-2xl mx-auto mt-10">
            <p className="text-sm font-semibold text-accent mb-3">Comparisons</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight leading-[1.1] text-ink text-balance">
              How Factory Flow compares
            </h1>
            <p className="mt-6 text-lg text-ink-2 leading-relaxed text-pretty">
              Honest, specific comparisons against common tools manufacturers already use.
            </p>
          </div>
        </Container>

        <section className="bg-surface border-y border-line py-16 md:py-20">
          <Container>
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
          </Container>
        </section>

        <Container className="py-16 md:py-20">
          <div className="max-w-xl mx-auto text-center">
            <p className="text-ink-2 mb-6">
              Don't see the tool you're using? Tell us what it is and we'll look into how Factory
              Flow compares.
            </p>
            <a
              href="mailto:support@factoryflow.io?subject=Compare%20Factory%20Flow%20to%20our%20tool&body=We%27re%20currently%20using%3A%20"
              className={buttonClass('secondary', 'md')}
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
