import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Mail, Plug, Tag, TrendingUp } from 'lucide-react';
import AppAppBar from './components/AppAppBar';
import Footer from './components/Footer';
import { Container, IconTile, buttonClass } from './components/ui';
import { trackSignupClick } from './analytics';
import { LogoMark } from './components/Logo';
import { SHOW_BLOG } from './featureFlags';

/*
 * About page content. Everything editable lives in these constants.
 * Claims here mirror what the rest of the site already says (Pricing, FAQ, comparisons).
 * If prices or terms change, update them here too.
 */

type TeamMember = {
  name: string;
  role: string;
  bio: string;
  /** Path under public/, e.g. /about/jane.jpg. Falls back to initials. */
  photo?: string;
  linkedin?: string;
};

/** Leave empty to hide the "Who's behind it" section entirely. */
const team: TeamMember[] = [
  // {
  //   name: 'Jane Smith',
  //   role: 'Founder',
  //   bio: 'Two or three sentences on relevant background.',
  //   photo: '/about/jane.jpg',
  //   linkedin: 'https://www.linkedin.com/in/…',
  // },
];

const facts = [
  {
    label: 'Based in',
    value: (
      <>
        Toronto, Ontario <span role="img" aria-label="Canada">🇨🇦</span>
      </>
    ),
  },
  // "Started", not "Founded": accurate before the business is formally registered.
  { label: 'Started', value: '2025' },
  { label: 'First live data', value: 'Within a few days' },
];

const story: string[] = [
  'Production monitoring is usually sold the expensive way: a sales call, a custom quote, hardware for every machine, and months of integration before anyone sees a number. A lot of shops get priced out and stay on clipboards and spreadsheets.',
  "We started Factory Flow in 2025 to do it differently. Connect the machines you already have, see live cycle time, downtime, and OEE within days, and pay a published monthly price you can cancel any time.",
];

const principles = [
  {
    icon: Tag,
    title: 'Published pricing',
    text: 'Every plan and price is listed on our website. No sales call, no custom quote, and no hardware to buy for each machine.',
  },
  {
    icon: CalendarCheck,
    title: 'Cancel any time',
    text: "Simple monthly plans. Cancel whenever you like with no penalty, and keep access until the end of the period you've paid for.",
  },
  {
    icon: Plug,
    title: 'Set up without a developer',
    text: 'Factory Flow Gateway connects to PLCs, OPC UA, MQTT, Modbus, CNCs, and databases without writing code or editing config files. Map hundreds of tags in minutes and clean up raw values with built-in conversions like scaling, unit conversion, and counter rollover. Included with Pro and Enterprise.',
  },
  {
    icon: TrendingUp,
    title: 'Grows with your plant',
    text: 'Start with a few machines and add more as you go. See performance by machine, line, and facility, then move up a plan when you want your team, alerts, or multiple facilities in one place.',
  },
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function AboutPage() {
  useEffect(() => {
    document.title = 'About | Factory Flow';
  }, []);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppAppBar backLink={{ to: '/', label: 'Back home' }} />
      <main className="pt-40 md:pt-44">
        {/* Intro */}
        <Container className="pb-12 md:pb-16">
          <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_18rem] lg:grid-cols-[minmax(0,1fr)_22rem] md:items-center lg:gap-16">
            <div className="max-w-3xl">
              {/* Phones: small mark above the heading (the large panel is md+ only). */}
              <div className="mb-6 inline-flex rounded-2xl bg-canvas p-3.5 shadow-sm ring-1 ring-line md:hidden">
                <LogoMark className="h-9 w-9 text-ink" />
              </div>
              <p className="text-sm font-semibold text-accent mb-3">About Factory Flow</p>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15] text-ink text-balance">
                Production monitoring without the enterprise price tag.
              </h1>
              <div className="mt-6 space-y-4 text-lg text-ink-2 leading-relaxed text-pretty">
                {story.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>

            <div
              aria-hidden
              className="hidden md:flex aspect-square items-center justify-center rounded-3xl border border-line bg-surface"
              style={{
                backgroundImage: 'radial-gradient(var(--color-line-strong) 1px, transparent 1px)',
                backgroundSize: '18px 18px',
              }}
            >
              <div className="rounded-[2rem] bg-canvas p-8 lg:p-10 shadow-sm ring-1 ring-line">
                <LogoMark className="h-24 w-24 lg:h-28 lg:w-28 text-ink" />
              </div>
            </div>
          </div>

          <dl className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line">
            {facts.map((f) => (
              <div key={f.label} className="bg-canvas px-6 py-5">
                <dt className="text-sm text-ink-3">{f.label}</dt>
                <dd className="mt-1 font-semibold text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Container>

        {/* What we do differently */}
        <section className="bg-surface border-y border-line py-14 md:py-20">
          <Container>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink">What we do differently</h2>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {principles.map((p) => (
                <div key={p.title} className="rounded-2xl border border-line bg-canvas p-6">
                  <IconTile icon={p.icon} />
                  <h3 className="mt-4 text-lg font-semibold text-ink">{p.title}</h3>
                  <p className="mt-2 text-ink-2 leading-relaxed">{p.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 max-w-3xl text-ink-2 leading-relaxed">
              We ship improvements regularly, from new features to faster dashboards and better reliability.{' '}
              {SHOW_BLOG && (
                <>
                  See what's new in our{' '}
                  <Link to="/blog/category/product" className="font-medium text-accent hover:text-accent-hover">
                    product updates
                  </Link>
                  , and check
                </>
              )}
              {!SHOW_BLOG && 'Check'} live uptime on our{' '}
              <a
                href="https://status.factoryflow.io"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-accent hover:text-accent-hover"
              >
                status page
              </a>
              .
            </p>
          </Container>
        </section>

        {/* Team (hidden while the list is empty) */}
        {team.length > 0 && (
          <Container className="py-14 md:py-20">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink">Who's behind it</h2>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {team.map((m) => (
                <article key={m.name} className="flex gap-5 rounded-2xl border border-line bg-canvas p-6">
                  {m.photo ? (
                    <img src={m.photo} alt="" className="h-16 w-16 flex-shrink-0 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-accent-soft text-lg font-semibold text-accent">
                      {initials(m.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-semibold text-ink">{m.name}</h3>
                    <p className="text-sm text-ink-3">{m.role}</p>
                    <p className="mt-3 text-ink-2 leading-relaxed">{m.bio}</p>
                    {m.linkedin && (
                      <a
                        href={m.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-block text-sm font-medium text-accent hover:text-accent-hover"
                      >
                        LinkedIn
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </Container>
        )}

        {/* Call to action */}
        <Container className="py-14 md:py-20">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight text-ink">See if it fits your floor</h2>
              <p className="mt-3 text-ink-2 leading-relaxed">
                Compare the plans, try the live demo, or email us about your machines. You'll hear back from the team.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <a href="mailto:support@factoryflow.io" className={buttonClass('secondary', 'md')}>
                <Mail className="w-4 h-4" />
                Email us
              </a>
              <Link to={{ pathname: '/', hash: '#pricing' }} className={buttonClass('secondary', 'md')}>
                See pricing
              </Link>
              <a
                href="https://app.factoryflow.io/register"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackSignupClick('about_page')}
                className={buttonClass('primary', 'md')}
              >
                Start free trial
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
