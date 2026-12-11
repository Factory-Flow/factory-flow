import { useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeftRight, ArrowRight, ChevronLeft, ChevronRight, Code2, Zap, ShieldCheck, Download, RefreshCw, Plug, SlidersHorizontal, ListChecks, ScrollText, Network } from 'lucide-react';
import Lightbox from '../Lightbox';
import { Section, SectionHeader, buttonClass } from '../ui';
import Showcase, { type ShowcaseItem } from '../Showcase';
import ConnectionPill from './ConnectionPill';
import { useRevealOnScroll } from './useRevealOnScroll';
import { AppleIcon, WindowsIcon, LinuxIcon } from './PlatformIcons';
import { MappingExample, ConversionExample, ChecksExample, SendExample, ActivityLogExample } from './StepVisuals';
import DownloadModal, { type Platform } from './DownloadModal';

const SHOW_DOWNLOAD_BUTTON = import.meta.env.VITE_SHOW_GATEWAY_DOWNLOAD === 'true';
const gatewayScreenshots = [
  {
    label: 'Gateway dashboard',
    src: '/gateway-app.jpg',
    alt: 'Factory Flow Gateway dashboard showing collector status, connections, throughput and logs',
    width: 2500,
    height: 1638,
  },
  {
    label: 'CNC machine details',
    src: '/gateway-app.png',
    alt: 'Factory Flow Gateway showing live CNC machine part counts from an OPC UA connection',
    width: 2868,
    height: 1856,
  },
];

function GatewayScreenshotCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const last = gatewayScreenshots.length - 1;
  const arrowClass = 'grid size-9 cursor-pointer place-items-center rounded-full border border-line bg-canvas text-ink-2 hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-40';

  function goTo(index: number) {
    if (!track.current || index < 0 || index > last) return;
    track.current.scrollTo({ left: index * track.current.clientWidth });
  }

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Factory Flow Gateway screenshots" className="mx-auto max-w-4xl">
      <div
        ref={track}
        tabIndex={0}
        aria-label="Scroll through Gateway screenshots"
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          if (clientWidth) setActive(Math.max(0, Math.min(last, Math.round(scrollLeft / clientWidth))));
        }}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          goTo(active + (event.key === 'ArrowRight' ? 1 : -1));
        }}
        className="flex aspect-[2500/1638] snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-2xl border border-line-strong bg-canvas shadow-xl shadow-ink/10 [scrollbar-width:none] motion-safe:scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-scrollbar]:hidden"
      >
        {gatewayScreenshots.map(({ label, ...image }, i) => (
          <div key={image.src} role="group" aria-roledescription="slide" aria-label={label} aria-hidden={active !== i} className="w-full flex-none snap-start">
            <Lightbox src={image.src} alt={image.alt} wrapperClassName="block h-full">
              <img {...image} className="block h-full w-full object-contain" draggable={false} loading="lazy" />
            </Lightbox>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-center gap-2">
        <button type="button" aria-label="Previous Gateway screenshot" disabled={active === 0} onClick={() => goTo(active - 1)} className={arrowClass}>
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        {gatewayScreenshots.map(({ src, label }, i) => (
          <button
            key={src}
            type="button"
            aria-label={`Show ${label}`}
            aria-current={active === i ? 'true' : undefined}
            onClick={() => goTo(i)}
            className="grid size-7 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span aria-hidden="true" className={`h-1.5 rounded-full ${active === i ? 'w-4 bg-accent' : 'w-1.5 bg-ink-3/50'}`} />
          </button>
        ))}
        <button type="button" aria-label="Next Gateway screenshot" disabled={active === last} onClick={() => goTo(active + 1)} className={arrowClass}>
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{gatewayScreenshots[active].label}, {active + 1} of {gatewayScreenshots.length}</p>
    </div>
  );
}

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  if (/Win/.test(ua)) return 'win';
  if (/Mac/.test(ua)) return 'mac-arm64';
  return 'linux';
}

function logo(src: string, alt: string) {
  return <img src={src} alt={alt} draggable={false} className="h-full w-auto max-w-full object-contain" loading="lazy" />;
}

const connectors: { label: string; description: string; url: string; icon: ReactNode; showLabel?: boolean; badge?: string }[] = [
  // Industrial
  { label: 'OPC UA', description: 'Industrial automation standard — Kepware, Ignition, Siemens S7-1500.', url: 'https://opcfoundation.org/about/opc-technologies/opc-ua/', icon: logo('/opcua-logo.png', 'OPC UA') },
  { label: 'Siemens S7', description: 'Read S7-300, S7-400, S7-1200 and S7-1500 PLCs directly.', url: 'https://www.siemens.com/global/en/products/automation/systems/industrial/plc.html', icon: logo('/siemens-logo.svg', 'Siemens S7') },
  { label: 'Modbus', description: 'Serial/TCP protocol for power meters, VFDs and temperature controllers.', url: 'https://modbus.org/', icon: logo('/modbus-logo.svg', 'Modbus') },
  { label: 'EtherNet/IP', description: 'Connect to Rockwell/Allen-Bradley ControlLogix, CompactLogix and Micro800 PLCs.', url: 'https://www.odva.org/technology-standards/key-technologies/ethernet-ip/', icon: logo('/ethernetip-logo.webp', 'EtherNet/IP') },
  { label: 'MTConnect', description: 'Open standard for machine tool data via HTTP/XML — Haas, Mazak, Okuma.', url: 'https://www.mtconnect.org/', icon: logo('/mtconnect-logo.png', 'MTConnect') },
  { label: 'Fanuc FOCAS', description: 'CNC machine data via the FOCAS library (Windows & Linux).', url: 'https://www.fanucamerica.com/', icon: logo('/fanuc-logo.svg', 'Fanuc FOCAS'), badge: 'Coming soon' },
  // Streaming
  { label: 'MQTT', description: 'Lightweight IoT protocol — Sparkplug B, HiveMQ, Mosquitto.', url: 'https://mqtt.org/', icon: logo('/mqtt-logo.svg', 'MQTT') },
  { label: 'WebSocket', description: 'Subscribe to one or more channels over a persistent socket.', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocket', icon: <Zap className="w-full h-full text-accent" strokeWidth={1.75} />, showLabel: true },
  { label: 'HTTP', description: 'Poll REST endpoints and receive webhook data.', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP', icon: <ArrowLeftRight className="w-full h-full text-accent" strokeWidth={1.75} />, showLabel: true },
  { label: 'GraphQL', description: 'Query GraphQL APIs over HTTP/HTTPS.', url: 'https://graphql.org/', icon: logo('/graphql-logo.svg', 'GraphQL') },
  // Databases (read-only)
  { label: 'SQL Server', description: 'MES, historian and OEE databases, read-only.', url: 'https://www.microsoft.com/en-us/sql-server', icon: logo('/sqlserver-logo.svg', 'SQL Server') },
  { label: 'PostgreSQL', description: 'PostgreSQL and TimescaleDB databases, read-only.', url: 'https://www.postgresql.org/', icon: logo('/postgresql-logo.svg', 'PostgreSQL') },
  { label: 'MySQL', description: 'MySQL and MariaDB databases, read-only.', url: 'https://www.mysql.com/', icon: logo('/mysql-logo.svg', 'MySQL') },
  { label: 'InfluxDB', description: 'Time-series data from InfluxDB 1.x, 2.x and 3, read-only.', url: 'https://www.influxdata.com/', icon: logo('/influxdb-logo.svg', 'InfluxDB') },
];

function SourcesCard() {
  return (
    <div className="rounded-2xl border border-line bg-canvas shadow-sm p-5">
      <div className="flex flex-wrap justify-center gap-x-1 gap-y-6 pb-3">
        {connectors.map((c) => (
          <ConnectionPill key={c.label} label={c.label} description={c.description} url={c.url} icon={c.icon} showLabel={c.showLabel} badge={c.badge} />
        ))}
      </div>
    </div>
  );
}

const gatewayTabs: ShowcaseItem[] = [
  {
    id: 'connect',
    icon: Plug,
    title: 'Connect to any source',
    description:
      'Use the equipment you already have. Read PLCs and CNCs directly, or tap into the brokers, APIs and databases already collecting data.',
    visual: <SourcesCard />,
  },
  {
    id: 'map',
    icon: Network,
    title: 'Map data to your machines',
    description:
      'Set up mapping without writing code or editing config files. Link each tag to a machine\'s data point in Factory Flow. Map hundreds of tags in minutes.',
    visual: <MappingExample />,
  },
  {
    id: 'convert',
    icon: SlidersHorizontal,
    title: 'Clean up raw data',
    description:
      'Turn raw registers, strings and bits into clean production numbers — no scripts. Chain as many conversions as you need, in any order.',
    visual: (
      <div className="space-y-4">
        <ConversionExample />
        <p className="text-sm text-ink-2">
          22 conversions, including scaling, unit conversion, BCD, regex, bit masks and counter rollover.{' '}
          <a
            href="https://docs.factoryflow.io"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-accent hover:text-accent-hover whitespace-nowrap"
          >
            See all conversions →
          </a>
        </p>
      </div>
    ),
  },
  {
    id: 'check',
    icon: ListChecks,
    title: 'Check every value',
    description:
      'Bad readings never reach your reports. Set the rules every value must pass, and choose whether a failure blocks the value or just warns you.',
    visual: <ChecksExample />,
  },
  {
    id: 'send',
    icon: ShieldCheck,
    title: 'Send securely',
    description:
      'Your networks stay isolated. Run a gateway on each segment — it only connects outbound over TLS, with no inbound ports.',
    visual: <SendExample />,
  },
  {
    id: 'logs',
    icon: ScrollText,
    title: 'Log every action',
    description:
      'Every connection attempt, data send, collector status change and server access is logged — so you always know what each gateway did, and when.',
    visual: <ActivityLogExample />,
  },
];

export default function GatewaySection() {
  const { ref, inView } = useRevealOnScroll<HTMLDivElement>();
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [downloadPlatform, setDownloadPlatform] = useState<Platform>('win');
  const defaultPlatform = useMemo(() => detectPlatform(), []);

  function openDownload(platform?: Platform) {
    setDownloadPlatform(platform ?? defaultPlatform);
    setDownloadOpen(true);
  }

  return (
    <Section id="gateway" className="overflow-x-clip">
      <SectionHeader
        eyebrow="Factory Flow Gateway"
        title="Connect the data sources you already have"
        lead="An optional desktop app that runs inside your factory network and connects the machines and systems you already have to Factory Flow."
      >
        {SHOW_DOWNLOAD_BUTTON && (
          <button type="button" onClick={() => openDownload()} className={buttonClass('primary', 'lg', 'mt-8')}>
            <Download className="w-4 h-4" />
            Download Gateway
          </button>
        )}
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-6 text-sm text-ink-3">
          <span>Runs on</span>
          <span className="inline-flex items-center gap-2 font-medium text-ink-2">
            <AppleIcon className="w-4 h-4" />
            macOS
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-ink-2">
            <WindowsIcon className="w-4 h-4" />
            Windows
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-ink-2">
            <LinuxIcon className="w-4 h-4" />
            Linux
          </span>
        </div>
        <p className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-ink-2">
          <RefreshCw className="w-4 h-4" strokeWidth={2} />
          Built-in updates
        </p>
      </SectionHeader>

      <div ref={ref} className={`gw-reveal ${inView ? 'gw-in-view' : ''}`}>
        <GatewayScreenshotCarousel />
      </div>

      <div className="mt-20 md:mt-24">
        <Showcase id="gateway" label="Gateway" items={gatewayTabs} frame="light" />
      </div>

      {/* API alternative — the Gateway is optional */}
      <div className="mt-16 md:mt-20 rounded-2xl border border-line bg-surface px-6 py-6 md:px-8 flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
        <div className="w-10 h-10 rounded-lg bg-accent-soft flex items-center justify-center flex-shrink-0">
          <Code2 className="w-5 h-5 text-accent" strokeWidth={1.75} />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-semibold text-ink">Don't need the Gateway?</h3>
          <p className="mt-1 text-sm text-ink-2 leading-relaxed">
            Send data straight to the Factory Flow API from your own systems, scripts or MES — available on every plan.
          </p>
        </div>
        <a
          href="https://docs.factoryflow.io/api"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass('secondary', 'md', 'self-start md:self-auto')}
        >
          API documentation
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>

      {SHOW_DOWNLOAD_BUTTON && (
        <DownloadModal open={downloadOpen} onClose={() => setDownloadOpen(false)} initialPlatform={downloadPlatform} />
      )}
    </Section>
  );
}
