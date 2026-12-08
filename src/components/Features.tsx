import { Layers, Gauge, TrendingDown, CalendarRange, Timer, PauseCircle, PackageCheck, Bell, Box, ShieldCheck, ShieldAlert, KeyRound, Users, Code2, ScrollText, Building2, Lock, Eye, Network, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import Lightbox from './Lightbox';
import { Section, SectionHeader, IconTile } from './ui';
import Showcase from './Showcase';
import CycleTimeMockup from './feature-mockups/CycleTimeMockup';
import OeeMockup from './feature-mockups/OeeMockup';
import ProductionMockup from './feature-mockups/ProductionMockup';
import DowntimeMockup from './feature-mockups/DowntimeMockup';
import LineViewMockup from './feature-mockups/LineViewMockup';
import AlertsMockup from './feature-mockups/AlertsMockup';
import LossesMockup from './feature-mockups/LossesMockup';
import PatternsMockup from './feature-mockups/PatternsMockup';

/* ---------------------------------------------------------------------------
 * Product visuals — coded, interactive mockups (see ./feature-mockups).
 * Layout View stays a real 3D render. The original screenshots are still in
 * /public (panel-*.png) if you want to switch any tab back.
 * ------------------------------------------------------------------------- */

const layoutViews = [
  {
    id: 'plant',
    label: 'Whole plant',
    src: '/layout-view.jpg',
    alt: 'Layout View: 3D factory map with live machine status',
    width: 2400,
    height: 1234,
  },
  {
    id: 'machine',
    label: 'Machine detail',
    src: '/layout-machine-detail.jpg',
    alt: 'Layout View: machine detail panel with status, cycle time, OEE, production and downtime',
    width: 2400,
    height: 1107,
  },
] as const;

function LayoutViewMockup() {
  const [index, setIndex] = useState(0);
  const count = layoutViews.length;
  const go = (d: number) => setIndex((i) => (i + d + count) % count);

  const arrow =
    'absolute top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full border border-line bg-canvas/90 backdrop-blur shadow-sm flex items-center justify-center text-ink-2 hover:text-ink hover:bg-canvas transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40';

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Layout View examples"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
      // Drags move the features carousel like every other panel; the arrows and dots switch images.
      className="relative w-full bg-canvas focus-visible:outline-none"
    >
      {layoutViews.map((v, i) => (
        <div
          key={v.id}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${count}: ${v.label}`}
          aria-hidden={index !== i}
          inert={index !== i}
          className={`transition-opacity duration-300 ${index === i ? 'relative opacity-100' : 'absolute inset-x-0 top-0 opacity-0 pointer-events-none'}`}
        >
          <Lightbox src={v.src} alt={v.alt} wrapperClassName="block">
            <img src={v.src} alt={v.alt} width={v.width} height={v.height} draggable={false} className="block w-full h-auto select-none" loading="lazy" />
          </Lightbox>
        </div>
      ))}

      {/* Arrows + dots sit above the image so they don't trigger the lightbox */}
      <button type="button" onClick={() => go(-1)} aria-label="Previous image" className={`${arrow} left-3`}>
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button type="button" onClick={() => go(1)} aria-label="Next image" className={`${arrow} right-3`}>
        <ChevronRight className="w-5 h-5" />
      </button>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 rounded-full bg-canvas/90 backdrop-blur border border-line px-2.5 py-1.5 shadow-sm">
        {layoutViews.map((v, i) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show ${v.label}`}
            aria-current={index === i}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${index === i ? 'w-5 bg-accent' : 'w-1.5 bg-ink-3/40 hover:bg-ink-3'}`}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Content
 * ------------------------------------------------------------------------- */

const features = [
  {
    id: 'cycle-time',
    icon: Timer,
    title: 'Cycle Time Monitoring',
    description: 'Every cycle compared against the expected time, live. See the average, the range, and how consistent the machine really is, so you catch drift before it backs up the line.',
    Visual: CycleTimeMockup,
  },
  {
    id: 'oee',
    icon: Gauge,
    title: 'OEE Tracking',
    description: 'Overall Equipment Effectiveness calculated live and broken down into Availability, Performance, and Quality, so you know exactly where efficiency is being lost.',
    Visual: OeeMockup,
  },
  {
    id: 'production',
    icon: PackageCheck,
    title: 'Production & Pace',
    description: 'Live part counts against the shift target, with a projection to end of shift and the rate needed to catch up. Scrap rate tracked alongside.',
    Visual: ProductionMockup,
  },
  {
    id: 'downtime',
    icon: PauseCircle,
    title: 'Downtime & Stops',
    description: 'Every stop is captured and categorized automatically, with no manual logging. See parts missed per cause, plus MTBF, MTTR and your longest run.',
    Visual: DowntimeMockup,
    bare: true,
  },
  {
    id: 'losses',
    icon: TrendingDown,
    title: 'Loss Breakdown',
    description: 'From planned to good parts in one view. Every missing part is traced to downtime, slow cycles or scrap, so you know which fix pays back most.',
    Visual: LossesMockup,
  },
  {
    id: 'patterns',
    icon: CalendarRange,
    title: 'Shift & Weekly Patterns',
    description: 'Compare shifts side by side and see which hours and weekdays each machine runs best, built up automatically from weeks of data.',
    Visual: PatternsMockup,
  },
  {
    id: 'lines',
    icon: Layers,
    title: 'Line & Facility Insights',
    description: 'Compare performance across every line and facility from one place. Spot which lines are underperforming, track trends over time, and drill into any machine for the full picture.',
    Visual: LineViewMockup,
  },
  {
    id: 'layout',
    icon: Box,
    title: 'Layout View',
    description: 'A 3D map of your factory with live analytics overlaid. See machine status, OEE, and output across every line and facility at a glance.',
    Visual: LayoutViewMockup,
    natural: true,
  },
  {
    id: 'alerts',
    icon: Bell,
    title: 'Threshold Alerts',
    description: 'Set custom thresholds on any metric — OEE, cycle time, downtime duration. Get notified the instant a machine underperforms so you can act before the shift is lost.',
    Visual: AlertsMockup,
  },
];

const security = [
  { icon: Eye,         title: 'Read-only on the plant floor', description: 'The Gateway never writes to your PLCs, controllers or machines, and database connections are read-only too.' },
  { icon: Network,     title: 'No inbound ports',             description: 'The Gateway only connects outbound, so it can run on an isolated network without opening your firewall.' },
  { icon: Lock,        title: 'Encrypted end to end',         description: 'TLS between your browser, the Gateway and Factory Flow. Credentials and secrets are encrypted at rest.' },
  { icon: KeyRound,    title: 'Single sign-on & 2FA',         description: 'Sign in with your identity provider, or add two-factor authentication to your account.' },
  { icon: Users,       title: 'Role-based access',            description: 'Admin, Editor or Viewer — control what each person can see and change.' },
  { icon: ScrollText,  title: 'Full audit trail',             description: 'Every change is recorded with who made it and when.' },
  { icon: Building2,   title: 'Private by design',            description: 'Every organization gets its own isolated workspace. No shared dashboards, no cross-customer access, no exceptions.' },
  { icon: Code2,       title: 'Scoped API keys',              description: 'Give each integration only the access it needs, and revoke keys at any time.' },
  { icon: ShieldAlert, title: 'Attack protection',            description: 'Cloudflare shields Factory Flow from bots and malicious traffic.' },
];

const showCertificationRoadmap = false;

const certifications = [
  { name: 'SOC 2 Type II', scope: 'Audited controls over the security, availability, and confidentiality of customer data.' },
  { name: 'ISO 27001',     scope: 'International standard for information security management across our organization.' },
  { name: 'IEC 62443',     scope: 'Security requirements specific to industrial automation and control systems.' },
];


export default function Features() {
  return (
    <Section id="features" tone="surface">
      <SectionHeader
        eyebrow="Features"
        title="One platform. Every machine."
        lead="Unlock real-time production insights from a single part counter. Monitor cycle times, production, downtime, and performance across your entire facility."
      />

      <Showcase
        id="feature"
        label="Features"
        items={features.map((f) => ({ id: f.id, icon: f.icon, title: f.title, description: f.description, visual: <f.Visual />, natural: f.natural, bare: f.bare }))}
      />

      {/* Security & access */}
      <div className="mt-24 md:mt-32 pt-16 md:pt-20 border-t border-line grid grid-cols-1 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-10 lg:gap-16">
        <div className="lg:sticky lg:top-28 self-start">
          <div className="mb-5">
            <IconTile icon={ShieldCheck} />
          </div>
          <p className="text-sm font-semibold text-accent mb-3">Security</p>
          <h3 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink text-balance">
            Security your IT team can sign off on
          </h3>
        </div>

        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
            {security.map((f) => (
              <div key={f.title}>
                <div className="flex items-center gap-3 mb-1.5">
                  <f.icon className="w-5 h-5 text-accent flex-shrink-0" strokeWidth={1.75} />
                  <h4 className="text-base font-semibold text-ink">{f.title}</h4>
                </div>
                <p className="pl-8 text-sm text-ink-2 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>

          {showCertificationRoadmap && (
            <div className="mt-12 pt-8 border-t border-line">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-3 mb-5">On our roadmap</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-10 gap-y-6">
                {certifications.map((s) => (
                  <div key={s.name}>
                    <div className="flex items-center gap-2 mb-1.5">
                      <h4 className="text-sm font-semibold text-ink">{s.name}</h4>
                      <span className="rounded-full border border-line-strong px-2 py-0.5 text-xs font-medium text-ink-3">Planned</span>
                    </div>
                    <p className="text-sm text-ink-2 leading-relaxed">{s.scope}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
