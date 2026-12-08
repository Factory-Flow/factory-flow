import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { comparisons } from '../data/comparisons';
import ToolTile from './compare/ToolTile';
import { Section, SectionHeader } from './ui';

export default function CompareTeaser() {
  return (
    <Section id="compare">
      <SectionHeader
        eyebrow="Comparisons"
        title="How Factory Flow compares"
        lead="Honest, specific comparisons against common tools manufacturers already use."
      />

      <div className="flex flex-wrap justify-center gap-3">
        {comparisons.map((c) => (
          <Link
            key={c.slug}
            to={`/compare/${c.slug}`}
            className="group w-[calc((100%-0.75rem)/2)] sm:w-[calc((100%-1.5rem)/3)] lg:w-[calc((100%-3.75rem)/6)] rounded-xl border border-line bg-canvas p-4 sm:p-6 flex flex-col items-center gap-2 sm:gap-3 text-center hover:bg-surface transition-colors"
          >
            <ToolTile logo={c.logo} />
            <span className="text-sm font-medium text-ink-2 group-hover:text-ink transition-colors">
              vs. {c.toolName}
            </span>
          </Link>
        ))}
      </div>

      <div className="text-center mt-8">
        <Link
          to="/compare"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover transition-colors group"
        >
          View all comparisons
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </Section>
  );
}
