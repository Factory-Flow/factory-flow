import Lightbox from './Lightbox';
import { Container, buttonClass } from './ui';
import { trackSignupClick } from '../analytics';

function HeroScreenshot({ className }: { className: string }) {
  return (
    <div className={`relative border border-line-strong bg-product shadow-xl shadow-ink/10 overflow-hidden ${className}`}>
      <Lightbox src="/line-view-example.png" alt="Factory Flow line view" wrapperClassName="block">
        <img
          src="/line-view-example.png"
          alt="Factory Flow line view"
          className="w-full h-auto block"
          width={3024}
          height={1526}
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
      className="relative bg-canvas pt-32 pb-20 md:pt-40 md:pb-28 xl:min-h-[680px] xl:flex xl:items-center overflow-hidden"
    >
      {/* Product visual — bleeds off the right edge on large screens */}
      <div className="hidden xl:block absolute top-1/2 -translate-y-1/2 right-[-6vw] w-[50vw] max-w-[900px]">
        <HeroScreenshot className="rounded-l-2xl border-r-0" />
      </div>

      {/* Container spans the full width over the bleeding screenshot — let clicks pass through its empty area */}
      <Container className="relative w-full pointer-events-none">
        <div className="max-w-xl pointer-events-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.08] text-ink text-balance">
            Every machine. Every line. Live.
          </h1>

          <p className="mt-6 text-lg text-ink-2 leading-relaxed text-pretty">
            Real-time production monitoring for any machine — no new hardware, no months of integration.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-3">
            <a
              href="https://app.factoryflow.io/register"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSignupClick('hero')}
              className={buttonClass('primary', 'lg')}
            >
              Get started
            </a>
            <a
              href="https://demo.factoryflow.io"
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass('secondary', 'lg')}
            >
              Try demo
            </a>
          </div>
          <p className="mt-4 text-sm text-ink-3">
            Limited spots available. Early members get 50% off their subscription for life.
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
