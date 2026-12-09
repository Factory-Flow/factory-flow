import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { comparisons } from '../data/comparisons';
import CompareCard from './compare/CompareCard';
import { Section, SectionHeader } from './ui';

export default function CompareTeaser() {
  return (
    <Section id="compare">
      <SectionHeader
        eyebrow="Comparisons"
        title="How Factory Flow compares"
        lead="Honest, specific comparisons against common tools manufacturers already use."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {comparisons.map((c) => (
          <CompareCard key={c.slug} comparison={c} hideLeadOnMobile />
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
