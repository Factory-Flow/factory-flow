import Lightbox from './Lightbox';
import { Container, buttonClass } from './ui';
import { trackSignupClick } from '../analytics';
import LatestPostPill from './blog/LatestPostPill';
import { TRIAL_DAYS } from '../trial';

function HeroScreenshot({ className }: { className: string }) {
  return (
    <div className={`relative border border-line-strong bg-canvas shadow-xl shadow-ink/10 overflow-hidden ${className}`}>
      <Lightbox src="/machine-view-example.webp" alt="Factory Flow machine analytics view" wrapperClassName="block">
        <img
          src="/machine-view-example.webp"
          alt="Factory Flow machine analytics view"
          className="w-full h-auto block"
          width={2000}
          height={1276}
          fetchPriority="high"
        />
      </Lightbox>
    </div>
  );
}

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative bg-canvas pt-44 pb-20 md:pt-48 md:pb-28 xl:pt-40 xl:min-h-[680px] xl:flex xl:items-center overflow-hidden"
    >
      {/* Product visual — bleeds off the right edge on large screens */}
      <div className="hidden xl:block absolute top-1/2 -translate-y-1/2 right-[-6vw] w-[42vw] max-w-[760px]">
        <HeroScreenshot className="rounded-l-2xl border-r-0" />
      </div>

      {/* Container spans the full width over the bleeding screenshot — let clicks pass through its empty area */}
      <Container className="relative w-full pointer-events-none">
        <div className="max-w-xl pointer-events-auto">
          <LatestPostPill className="mb-6" />
          <h1 className="text-4xl md:text-5xl lg:text-4xl font-semibold tracking-tight leading-[1.08] text-ink text-balance">
            Production Monitoring.<br/>Simplified.
          </h1>

          <p className="mt-6 text-lg text-ink-2 leading-relaxed text-pretty">
            Turn your existing machine data into real-time production insights. No new hardware. No complicated integrations.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-3">
            <a
              href="https://app.factoryflow.io/register"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSignupClick('hero')}
              className={buttonClass('primary', 'lg')}
            >
              Start free trial
            </a>
            <a
              href="https://demo.factoryflow.io/login?demo=1"
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass('secondary', 'lg')}
            >
              Try demo
            </a>
          </div>
          <p className="mt-4 text-sm text-ink-3">
            Try any plan free for {TRIAL_DAYS} days, then get 50% off for life as an early member.
          </p>
        </div>

        {/* Stacked below the copy on smaller screens */}
        <div className="xl:hidden mt-14 pointer-events-auto">
          <HeroScreenshot className="rounded-2xl" />
        </div>
      </Container>
    </section>
  );
}
