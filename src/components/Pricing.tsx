import { Check, Server } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Section, SectionHeader, buttonClass } from './ui';
import { trackSignupClick, type SignupLocation } from '../analytics';
import { TRIAL_DAYS, TRIAL_LABEL } from '../trial';

export default function Pricing() {
  const scrollToGateway = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById('gateway')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToLimits = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById('plan-limits')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tiers = [
    {
      name: 'Basic',
      price: '$199',
      cadence: 'CAD / month',
      features: [
        'Track machine cycle time, OEE, production and downtime in real time',
        'Performance insights at the machine, line, and facility level',
        'Compare shift and machine performance side by side',
        'Connect your systems via the Factory Flow API for seamless data ingestion',
        'Full audit trail for compliance and accountability'
      ],
      cta: {
        label: 'Start free trial',
        href: 'https://app.factoryflow.io/register',
        location: 'pricing_basic' as SignupLocation,
      },
    },
    {
      name: 'Pro',
      price: '$499',
      cadence: 'CAD / month',
      features: [
        'Everything in Basic',
        'Visualize your factory in 3D with overlaid analytics',
        'Invite your team to collaborate',
        'Set up rules to notify your team the instant performance issues occur',
        <>
          Connect directly to your data sources with{' '}
          <a href="#gateway" onClick={scrollToGateway} className="font-medium text-accent hover:text-accent-hover">
            Factory Flow Gateway
          </a>
        </>
      ],
      cta: {
        label: 'Start free trial',
        href: 'https://app.factoryflow.io/register',
        location: 'pricing_pro' as SignupLocation,
      },
      highlight: true,
    },
    {
      name: 'Enterprise',
      price: '$1499',
      cadence: 'CAD / month',
      features: [
        'Everything in Pro',
        'Manage multiple facilities under one organization',
        'Higher limits across machines, users, facilities, and more',
        'Retain up to 1 year of historical data'
      ],
      cta: {
        label: 'Start free trial',
        href: 'https://app.factoryflow.io/register',
        location: 'pricing_enterprise' as SignupLocation,
      },
    },
  ];

  const selfHostedFeatures = [
    'Deploy Factory Flow entirely within your own infrastructure',
    'Full data sovereignty — no data leaves your environment',
    'Unlimited access across all resources and account limits',
    'Configurable data retention and automated backup schedules',
    'LDAP/Active Directory integration for user authentication',
    'Custom SMTP configuration for email delivery',
  ];

  const usageTable = [
    { label: 'Facilities',           basic: '1',          pro: '2',          enterprise: '5',        selfHosted: 'Unlimited*' },
    { label: 'Machines',             basic: '5',          pro: '25',         enterprise: '100',      selfHosted: 'Unlimited*' },
    { label: 'Production lines',     basic: '1',          pro: '3',          enterprise: '15',       selfHosted: 'Unlimited*' },
    { label: 'Shifts',               basic: '3',          pro: '5',          enterprise: '10',       selfHosted: 'Unlimited*' },
    { label: 'Team members',         basic: '1',          pro: '5',          enterprise: '20',       selfHosted: 'Unlimited*' },
    { label: 'Connected machines',   basic: '5',          pro: '25',         enterprise: '100',      selfHosted: 'Unlimited*' },
    { label: 'Layouts',              basic: '—',          pro: '2',          enterprise: '5',        selfHosted: 'Unlimited*' },
    { label: 'Gateway licenses',     basic: '—',          pro: '1',          enterprise: '3',        selfHosted: 'Custom' },
    { label: 'Alert rules',          basic: '—',          pro: '10',         enterprise: '50',       selfHosted: 'Unlimited*' },
    { label: 'Alert groups',         basic: '—',          pro: '3',          enterprise: '10',       selfHosted: 'Unlimited*' },
    { label: 'Alert group members',  basic: '—',          pro: '5',          enterprise: '20',       selfHosted: 'Unlimited*' },
    { label: 'Alert history',        basic: '—',          pro: '500',        enterprise: '1,000',    selfHosted: 'Unlimited*' },
    { label: 'Audit logs',           basic: '100',        pro: '500',        enterprise: '1,000',    selfHosted: 'Unlimited*' },
    { label: 'API tokens',           basic: '1',          pro: '5',          enterprise: '10',        selfHosted: 'Unlimited*' },
    { label: 'API requests / month', basic: '350,000',    pro: '750,000',    enterprise: '1,000,000', selfHosted: 'Unlimited*' },
    { label: 'Email alerts / month', basic: '—',          pro: '500',        enterprise: '1,000',    selfHosted: 'Unlimited*' },
    { label: 'Data retention',       basic: '3 months',   pro: '6 months',   enterprise: '1 year',   selfHosted: 'Unlimited*' },
  ];

  const comingSoon = (
    <span className="inline-flex items-center rounded-full bg-surface border border-line px-2 py-0.5 text-xs font-medium text-ink-3">
      Coming soon
    </span>
  );

  const compareLink = (
    <a href="#plan-limits" onClick={scrollToLimits} className="mt-5 inline-block text-sm font-medium text-accent hover:text-accent-hover transition-colors">
      Compare all features →
    </a>
  );

  return (
    <Section id="pricing" tone="surface">
      <SectionHeader eyebrow="Pricing" title="Choose the plan that fits your operation" lead={`Every plan starts with a ${TRIAL_LABEL}. Simple monthly pricing. Cancel anytime.`} />

      {/* Pricing cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={`relative flex flex-col rounded-2xl p-8 bg-canvas shadow-sm ${tier.highlight ? 'border-2 border-accent' : 'border border-line'}`}
          >
            {tier.highlight && (
              <span className="absolute -top-3 left-8 rounded-full bg-accent text-white text-xs font-semibold px-3 py-1">
                Most popular
              </span>
            )}

            <h3 className="text-lg font-semibold text-ink">{tier.name}</h3>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-semibold tracking-tight text-ink">{tier.price}</span>
              <span className="text-sm text-ink-3">{tier.cadence}</span>
            </div>
            <p className="mt-2 text-sm font-medium text-accent">{TRIAL_DAYS} days free, then billed monthly</p>

            <a href={tier.cta.href} onClick={() => trackSignupClick(tier.cta.location)} className={buttonClass(tier.highlight ? 'primary' : 'secondary', 'md', 'mt-6')}>
              {tier.cta.label}
            </a>

            <div className="mt-8 border-t border-line pt-6 flex-1 flex flex-col">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-3 mb-4">What you can do</p>
              <ul className="space-y-3 flex-1">
                {tier.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-ink-2">
                    <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent" strokeWidth={2.5} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              {compareLink}
            </div>
          </div>
        ))}
      </div>

      {/* Self-Hosted Tier */}
      <div className="mt-6 flex flex-col md:flex-row md:items-center gap-8 rounded-2xl p-8 border border-line bg-canvas shadow-sm">
        <div className="flex-shrink-0 flex items-center gap-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-accent-soft">
            <Server className="h-5 w-5 text-accent" strokeWidth={1.75} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-ink">Self-Hosted</h3>
              {comingSoon}
            </div>
            <p className="text-sm text-ink-3 mt-0.5">On-premise deployment</p>
          </div>
        </div>

        <div className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5">
            {selfHostedFeatures.map((feature) => (
              <div key={feature} className="flex items-start gap-3 text-sm leading-relaxed text-ink-2">
                <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent" strokeWidth={2.5} />
                <span>{feature}</span>
              </div>
            ))}
          </div>
          {compareLink}
        </div>

        <div className="flex-shrink-0">
          <a href="mailto:sales@factoryflow.io" className={buttonClass('secondary', 'md')}>
            Contact sales
          </a>
        </div>
      </div>

      {/* Usage limits table */}
      <div className="mt-20">
        <h3 id="plan-limits" className="scroll-mt-24 text-2xl font-semibold tracking-tight text-ink mb-6">Plan limits</h3>
        {/* Scroll wrapper has top padding so the Pro pill can straddle the border without being clipped */}
        <div className="overflow-x-auto pt-3 -mt-3">
          <div className="min-w-[640px] rounded-2xl border border-line bg-canvas shadow-sm">
          {/* border-separate so cell corners can be rounded (the Pro column matches the "Most popular" card) */}
          <table className="w-full text-sm border-separate border-spacing-0">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 text-left px-4 sm:px-6 py-4 text-xs font-semibold uppercase tracking-wider text-ink-3 w-1/3 bg-surface border-b border-line rounded-tl-2xl">
                  Feature
                </th>
                {[
                  { name: 'Basic', note: '$199 CAD/mo' },
                  { name: 'Pro', note: '$499 CAD/mo' },
                  { name: 'Enterprise', note: '$1,499 CAD/mo' },
                ].map((col) => (
                  <th
                    key={col.name}
                    className={`px-6 py-4 text-center font-semibold text-ink border-b border-line ${
                      col.name === 'Pro'
                        ? 'relative bg-accent-soft border-x-2 border-t-2 border-x-accent border-t-accent rounded-t-2xl'
                        : 'bg-surface'
                    }`}
                  >
                    {col.name === 'Pro' && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">
                        Most popular
                      </span>
                    )}
                    <div>{col.name}</div>
                    <div className="text-xs text-ink-3 font-normal mt-0.5">{col.note}</div>
                  </th>
                ))}
                <th className="px-6 py-4 text-center font-semibold text-ink bg-surface border-b border-line rounded-tr-2xl">
                  <div>Self-Hosted</div>
                  <div className="flex justify-center mt-1">{comingSoon}</div>
                  <div className="text-xs text-ink-3 font-normal mt-0.5">Contact sales</div>
                </th>
              </tr>
            </thead>
            <tbody>
              {usageTable.map((row, i) => {
                const first = i === 0;
                const last = i === usageTable.length - 1;
                const divider = first ? '' : 'border-t border-line';
                const cell = `px-6 py-3.5 transition-colors group-hover:bg-surface/60 ${divider}`;
                return (
                  <tr key={row.label} className="group">
                    <td className={`px-4 sm:px-6 py-3.5 sticky left-0 z-10 bg-canvas group-hover:bg-surface transition-colors ${divider} text-ink-2 ${last ? 'rounded-bl-2xl' : ''}`}>{row.label}</td>
                    <td className={`${cell} text-center tabular-nums text-ink`}>{row.basic}</td>
                    <td
                      className={`px-6 py-3.5 text-center tabular-nums text-ink font-medium bg-accent-soft/40 border-x-2 border-x-accent ${divider} ${
                        last ? 'border-b-2 border-b-accent rounded-b-2xl' : ''
                      }`}
                    >
                      {row.pro}
                    </td>
                    <td className={`${cell} text-center tabular-nums text-ink`}>{row.enterprise}</td>
                    <td className={`${cell} text-center tabular-nums text-ink ${last ? 'rounded-br-2xl' : ''}`}>{row.selfHosted}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
        <p className="mt-4 text-sm text-ink-3">* Subject to your infrastructure capacity.</p>
        <p className="mt-2 text-sm text-ink-3">
          Plan limits may change. See our{' '}
          <Link to="/terms" className="text-accent hover:text-accent-hover underline">Terms of Service</Link>{' '}
          for how changes apply to your subscription.
        </p>
      </div>
    </Section>
  );
}
