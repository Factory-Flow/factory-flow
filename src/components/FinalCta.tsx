import { Container, buttonClass } from './ui';
import { trackSignupClick } from '../analytics';
import { TRIAL_DAYS } from '../trial';

/** Closing call to action between the FAQ and the footer. */
export default function FinalCta() {
  return (
    <section className="bg-canvas pb-20 md:pb-28">
      <Container>
        <div className="rounded-3xl border border-line bg-surface px-6 py-12 md:px-12 md:py-16 text-center">
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-ink text-balance">
            Ready to see your whole plant live?
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-lg text-ink-2 leading-relaxed text-pretty">
            Start with one machine and a part counter — most teams are live within days, well inside your {TRIAL_DAYS}-day free trial.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <a href="https://app.factoryflow.io/register" target="_blank" rel="noopener noreferrer" onClick={() => trackSignupClick('final_cta')} className={buttonClass('primary', 'lg')}>
              Start free trial
            </a>
            <a href="https://demo.factoryflow.io/login?demo=1" target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'lg')}>
              Try demo
            </a>
          </div>
          <p className="mt-6 text-sm text-ink-3">
            Questions?{' '}
            <a href="mailto:support@factoryflow.io" className="font-medium text-accent hover:text-accent-hover">
              Email support@factoryflow.io
            </a>
          </p>
        </div>
      </Container>
    </section>
  );
}
