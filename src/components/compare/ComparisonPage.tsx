import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Check,
  Minus,
  X,
  Timer,
  Plug,
  Gauge,
  Bell,
  Layers,
  Wrench,
  Database,
  Smartphone,
  KeyRound,
  Clock,
  Crosshair,
  PauseCircle,
  Activity,
  Cpu,
  TrendingUp,
  Package,
  Award,
  Info,
  DollarSign,
  LayoutDashboard,
  Blocks,
  Factory,
  Shuffle,
  Truck,
  PlusCircle,
  WifiOff,
  Circle,
  Target,
  Bug,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AppAppBar from '../AppAppBar';
import Footer from '../Footer';
import { Container, buttonClass } from '../ui';
import { trackSignupClick } from '../../analytics';
import FactoryFlowMark from './FactoryFlowMark';
import ToolTile from './ToolTile';
import type { ToolLogo } from './types';
import Walkthrough, { type WalkthroughDefinition } from './walkthrough/Walkthrough';
import { TRIAL_DAYS } from '../../trial';

export type { ToolLogo, ToolIconComponent } from './types';

export type ComparisonCellKind = 'yes' | 'no' | 'partial';

export type ComparisonCell = { kind: ComparisonCellKind; text: string };

export type ComparisonRow = {
  label: string;
  alternative: ComparisonCell;
  factoryFlow: ComparisonCell;
};

export type OtherComparison = {
  slug: string;
  toolName: string;
  logo: ToolLogo;
};

export type ComparisonPageProps = {
  toolName: string;
  logo: ToolLogo;
  title: ReactNode;
  lead: string;
  intro: string;
  rows: ComparisonRow[];
  whenGoodTitle: string;
  whenGoodParagraphs: string[];
  walkthrough?: WalkthroughDefinition;
  otherComparisons?: OtherComparison[];
};

function CellIcon({ kind }: { kind: ComparisonCellKind }) {
  if (kind === 'yes') {
    return <Check className="w-4 h-4 text-run flex-shrink-0 mt-0.5" strokeWidth={2.5} />;
  }
  if (kind === 'partial') {
    return <Minus className="w-4 h-4 text-idle flex-shrink-0 mt-0.5" strokeWidth={2.5} />;
  }
  return <X className="w-4 h-4 text-fault/80 flex-shrink-0 mt-0.5" strokeWidth={2.5} />;
}

const cellTone: Record<ComparisonCellKind, { bg: string; text: string }> = {
  yes: { bg: 'bg-run/[0.05]', text: 'text-ink' },
  partial: { bg: 'bg-idle/[0.05]', text: 'text-ink-2' },
  no: { bg: '', text: 'text-ink-3' },
};

const rowIcons: Record<string, LucideIcon> = {
  'Setup time': Timer,
  'Connecting to machines': Plug,
  'OEE calculation': Gauge,
  'Alerting on thresholds': Bell,
  'Multi-line / facility rollups': Layers,
  'Who maintains it': Wrench,
  'Historical data & export': Database,
  'Mobile / remote access': Smartphone,
  'Access control': KeyRound,
  'Cycle time collection': Clock,
  'Accuracy': Crosshair,
  'Downtime causes': PauseCircle,
  'Real-time visibility': Activity,
  'No PLC or sensor on a machine?': Cpu,
  'Historical trends': TrendingUp,
  'What you get out of the box': Package,
  'OEE & downtime out of the box': Gauge,
  'Ongoing maintenance': Wrench,
  'Multi-facility rollups': Layers,
  'Track record & ecosystem': Award,
  'What it is': Info,
  'OEE & cycle time tracking': Gauge,
  Cost: DollarSign,
  'Best fit': Target,
  'Time to first dashboard': LayoutDashboard,
  'Beyond monitoring': Blocks,
  'Machine focus': Factory,
  'OEE tracking': Gauge,
  'Mixed, non-CNC fleets': Shuffle,
  'Track record': Award,
  "How it's delivered": Truck,
  'Adding a new machine': PlusCircle,
  'Remote / mobile access': Smartphone,
  'Works without a network connection': WifiOff,
  'Underlying stack': Database,
  'Handling flaky sensors & missing data': WifiOff,
  'Downtime & OEE definitions': Gauge,
  'Testing against real failure modes': Bug,
  'Access control & security': KeyRound,
};

function RowIcon({ label }: { label: string }) {
  const Icon = rowIcons[label] ?? Circle;
  return <Icon className="w-4 h-4 text-ink-3 flex-shrink-0" strokeWidth={2} />;
}

export default function ComparisonPage({
  toolName,
  logo,
  title,
  lead,
  intro,
  rows,
  whenGoodTitle,
  whenGoodParagraphs,
  walkthrough,
  otherComparisons = [],
}: ComparisonPageProps) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppAppBar backLink={{ to: '/compare', label: 'All comparisons' }} />
      <main className="pt-44 md:pt-48">
        {/* Header */}
        <Container className="pb-12 md:pb-16">
          <div className="flex items-center gap-2.5 text-sm font-medium text-ink-2">
            <div className="w-6 h-6 rounded-md bg-white border border-line flex items-center justify-center flex-shrink-0">
              <FactoryFlowMark className="w-4 h-4 text-black" />
            </div>
            <span className="text-ink">Factory Flow</span>
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-3">vs</span>
            <ToolTile logo={logo} size="xs" />
            <span>{toolName}</span>
          </div>

          <h1 className="mt-6 max-w-4xl text-4xl md:text-5xl font-semibold tracking-tight leading-[1.1] text-ink text-balance">
            {title}
          </h1>

          <p className="mt-6 max-w-2xl text-lg md:text-xl text-ink-2 leading-relaxed text-pretty">{lead}</p>
        </Container>

        {/* Overview */}
        <Container className="pb-16 md:pb-20">
          <div className="border-t border-line pt-10 md:pt-12 grid gap-4 lg:grid-cols-12 lg:gap-12">
            <h2 className="lg:col-span-4 text-sm font-semibold text-ink-3">Overview</h2>
            <p className="lg:col-span-8 text-base md:text-lg text-ink-2 leading-relaxed text-pretty">{intro}</p>
          </div>
        </Container>

        {/* Comparison table */}
        <section className="bg-surface border-y border-line py-16 md:py-20">
          <Container>
            <div className="rounded-2xl border border-line bg-canvas shadow-sm overflow-x-auto">
              <div className="min-w-[640px]">
                <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-line bg-surface">
                  <div className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-ink-3 flex items-center">Feature</div>
                  <div className="px-6 py-4 flex items-center gap-2.5">
                    <ToolTile logo={logo} size="xs" />
                    <span className="text-sm font-semibold text-ink-2 truncate">{toolName}</span>
                  </div>
                  <div className="px-6 py-4 flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-md bg-white border border-line flex items-center justify-center flex-shrink-0">
                      <FactoryFlowMark className="w-4 h-4 text-black" />
                    </div>
                    <span className="text-sm font-semibold text-ink truncate">Factory Flow</span>
                  </div>
                </div>
                <div className="divide-y divide-line">
                  {rows.map((row) => (
                    <div key={row.label} className="grid grid-cols-[1fr_1fr_1fr]">
                      <div className="px-6 py-4 text-sm font-medium text-ink flex items-center gap-2.5">
                        <RowIcon label={row.label} />
                        {row.label}
                      </div>
                      <div className={`px-6 py-4 flex items-start gap-2 ${cellTone[row.alternative.kind].bg}`}>
                        <CellIcon kind={row.alternative.kind} />
                        <span className={`text-sm leading-snug ${cellTone[row.alternative.kind].text}`}>{row.alternative.text}</span>
                      </div>
                      <div className={`px-6 py-4 flex items-start gap-2 ${cellTone[row.factoryFlow.kind].bg}`}>
                        <CellIcon kind={row.factoryFlow.kind} />
                        <span className={`text-sm leading-snug ${cellTone[row.factoryFlow.kind].text}`}>{row.factoryFlow.text}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <p className="sm:hidden text-xs text-ink-3 mt-3">Swipe to see the full table →</p>
          </Container>
        </section>

        {walkthrough && (
          <Container className="pt-16 md:pt-24">
            <Walkthrough walkthrough={walkthrough} toolName={toolName} logo={logo} />
          </Container>
        )}

        <Container className="py-16 md:py-20">
          {/* When the alternative still makes sense */}
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
            <h2 className="lg:col-span-5 text-2xl md:text-3xl font-semibold tracking-tight text-ink text-balance">{whenGoodTitle}</h2>
            <div className="lg:col-span-7 space-y-4">
              {whenGoodParagraphs.map((paragraph, i) => (
                <p key={i} className="text-base text-ink-2 leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* See also */}
          {otherComparisons.length > 0 && (
            <div className="mt-16 md:mt-20 grid gap-6 lg:grid-cols-12 lg:gap-12">
              <h2 className="lg:col-span-4 text-sm font-semibold text-ink-3">More comparisons</h2>
              <ul className="lg:col-span-8 grid sm:grid-cols-2 sm:gap-x-8 border-t border-line">
                {otherComparisons.map((c) => (
                  <li key={c.slug} className="border-b border-line">
                    <Link
                      to={`/compare/${c.slug}`}
                      className="group flex items-center gap-3 py-4 text-sm"
                    >
                      <ToolTile logo={c.logo} size="xs" />
                      <span className="flex-1 min-w-0 text-ink-2 group-hover:text-ink transition-colors">
                        <span className="text-ink-3">vs.</span> <span className="font-medium">{c.toolName}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-ink-3 group-hover:text-accent group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* CTA */}
          <div className="mt-16 md:mt-20 rounded-2xl border border-line bg-surface p-8 md:p-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink">Get started today</h2>
              <p className="mt-3 text-ink-2">See your machines live in Factory Flow without months of integration work. Try any plan free for {TRIAL_DAYS} days.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <a href="https://app.factoryflow.io/register" target="_blank" rel="noopener noreferrer" onClick={() => trackSignupClick('compare')} className={buttonClass('primary', 'lg')}>
                Start free trial
              </a>
              <a href="https://demo.factoryflow.io/login?demo=1" target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'lg')}>
                Try demo
              </a>
            </div>
          </div>

        </Container>
      </main>
      <Footer />
    </div>
  );
}
