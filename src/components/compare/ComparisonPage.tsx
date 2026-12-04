import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowLeft,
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
  Users,
  TrendingUp,
  Package,
  FileText,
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
import MatchupBadge from './MatchupBadge';
import ToolTile from './ToolTile';
import type { ToolLogo } from './types';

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
  intro: string;
  rows: ComparisonRow[];
  whenGoodTitle: string;
  whenGoodParagraphs: string[];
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
  'Labor cost': Users,
  'Historical trends': TrendingUp,
  'What you get out of the box': Package,
  'Licensing model': FileText,
  'OEE & downtime out of the box': Gauge,
  'Ongoing maintenance': Wrench,
  'Multi-facility rollups': Layers,
  'Track record & ecosystem': Award,
  'What it is': Info,
  'OEE & cycle time tracking': Gauge,
  Pricing: DollarSign,
  'Best fit': Target,
  'Time to first dashboard': LayoutDashboard,
  'Beyond monitoring': Blocks,
  'Machine focus': Factory,
  'OEE tracking': Gauge,
  'Mixed, non-CNC fleets': Shuffle,
  'Track record': Award,
  "How it's delivered": Truck,
  'Cost model': DollarSign,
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
  intro,
  rows,
  whenGoodTitle,
  whenGoodParagraphs,
  otherComparisons = [],
}: ComparisonPageProps) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppAppBar />
      <main className="pt-28 md:pt-32">
        {/* Header */}
        <Container className="pb-16 md:pb-20">
          <Link
            to="/compare"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 hover:text-ink transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            All comparisons
          </Link>

          <div className="max-w-3xl mx-auto text-center mt-10">
            <div className="mb-8">
              <MatchupBadge toolName={toolName} logo={logo} size="lg" />
            </div>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight leading-[1.1] text-ink text-balance">
              {title}
            </h1>
            <p className="mt-6 text-lg text-ink-2 leading-relaxed max-w-2xl mx-auto text-pretty">{intro}</p>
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
                    <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center flex-shrink-0">
                      <FactoryFlowMark className="w-4 h-4 text-white" />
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
            <p className="sm:hidden text-xs text-ink-3 text-center mt-3">Swipe to see the full table →</p>
          </Container>
        </section>

        <Container className="py-16 md:py-20">
          {/* When the alternative still makes sense */}
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink mb-4 text-balance">{whenGoodTitle}</h2>
            <div className="space-y-4">
              {whenGoodParagraphs.map((paragraph, i) => (
                <p key={i} className="text-base text-ink-2 leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="max-w-2xl mx-auto mt-16 rounded-2xl border border-line bg-surface p-8 md:p-10 text-center">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink">Get started today</h2>
            <p className="mt-3 text-ink-2">See your machines live in Factory Flow without months of integration work.</p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <a href="https://app.factoryflow.io/register" target="_blank" rel="noopener noreferrer" onClick={() => trackSignupClick('compare')} className={buttonClass('primary', 'lg')}>
                Get started
              </a>
              <a href="https://demo.factoryflow.io/login?demo=1" target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'lg')}>
                Try demo
              </a>
            </div>
          </div>

          {/* See also */}
          {otherComparisons.length > 0 && (
            <div className="mt-20 pt-12 border-t border-line">
              <p className="text-sm font-semibold text-ink-3 text-center mb-6">More comparisons</p>
              <div className="rounded-2xl border border-line overflow-hidden grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px bg-line">
                {otherComparisons.map((c) => (
                  <Link
                    key={c.slug}
                    to={`/compare/${c.slug}`}
                    className="group bg-canvas p-4 sm:p-5 flex flex-col items-center gap-2 text-center hover:bg-surface transition-colors"
                  >
                    <ToolTile logo={c.logo} size="sm" />
                    <span className="text-sm font-medium text-ink-2 group-hover:text-ink transition-colors">
                      vs. {c.toolName}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </Container>
      </main>
      <Footer />
    </div>
  );
}
