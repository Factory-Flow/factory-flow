import {
  AlertTriangle,
  ArrowLeftRight,
  Bug,
  Clock,
  Database,
  Filter,
  FunctionSquare,
  Link2,
  Mail,
  Merge,
  MessageSquare,
  Network,
  Radio,
  Server,
  Split,
  Activity,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import FloatingPanel from '../../FloatingPanel';
import { NODE_H, PAD, nodeWidth, type Flow, type NodeKind, type PlacedNode } from './flow';

/* Small, flat stand-ins for Node-RED's editor: nodes placed on a dotted canvas
 * with curved wires between ports. Generic shapes only, to show the work
 * involved, not to reproduce the product's UI. */

const kinds: Record<NodeKind, { bg: string; Icon: typeof Radio; in: boolean; out: boolean }> = {
  inject: { bg: '#a6bbcf', Icon: Clock, in: false, out: true },
  'mqtt-in': { bg: '#d8bfd8', Icon: Radio, in: false, out: true },
  opcua: { bg: '#3fadb5', Icon: Network, in: true, out: true },
  modbus: { bg: '#e9967a', Icon: Server, in: false, out: true },
  function: { bg: '#fdd0a2', Icon: FunctionSquare, in: true, out: true },
  switch: { bg: '#e2d96e', Icon: Split, in: true, out: true },
  change: { bg: '#e2d96e', Icon: ArrowLeftRight, in: true, out: true },
  filter: { bg: '#e2d96e', Icon: Filter, in: true, out: true },
  join: { bg: '#e2d96e', Icon: Merge, in: true, out: true },
  'link-out': { bg: '#dddddd', Icon: Link2, in: true, out: false },
  'link-in': { bg: '#dddddd', Icon: Link2, in: false, out: true },
  'influxdb-out': { bg: '#c0cee0', Icon: Database, in: true, out: false },
  catch: { bg: '#e49191', Icon: AlertTriangle, in: false, out: true },
  status: { bg: '#94c1d0', Icon: Activity, in: false, out: true },
  email: { bg: '#c7e9c0', Icon: Mail, in: true, out: false },
  debug: { bg: '#87a980', Icon: Bug, in: true, out: false },
  comment: { bg: '#ffffff', Icon: MessageSquare, in: false, out: false },
};

type Hovered = { node: PlacedNode; rect: DOMRect };

function NodeBox({ node, onShow, onHide }: { node: PlacedNode; onShow: (h: Hovered) => void; onHide: () => void }) {
  const k = kinds[node.kind];
  const w = nodeWidth(node.label);
  const port = 'absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-[2px] border border-black/30 bg-[#d9d9d9]';

  if (node.kind === 'comment') {
    return (
      <span className="absolute flex items-center gap-1.5 text-[12px] italic text-[#888] whitespace-nowrap" style={{ left: node.x, top: node.y, height: NODE_H }}>
        <k.Icon className="w-3.5 h-3.5" strokeWidth={2} />
        {node.label}
      </span>
    );
  }

  const hasCode = !!node.code;
  const show = (e: React.SyntheticEvent<HTMLElement>) => onShow({ node, rect: e.currentTarget.getBoundingClientRect() });

  return (
    <span
      className={`absolute flex items-center rounded-[5px] border border-black/25 text-[12px] text-[#333] ${
        hasCode ? 'cursor-help hover:ring-2 hover:ring-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60' : ''
      }`}
      style={{ left: node.x, top: node.y, width: w, height: NODE_H, background: k.bg }}
      {...(hasCode
        ? { tabIndex: 0, 'aria-label': `function ${node.label}, show code`, onMouseEnter: show, onFocus: show, onMouseLeave: onHide, onBlur: onHide }
        : {})}
    >
      {k.in && <span aria-hidden className={`${port} -left-[5px]`} />}
      <span className="h-full w-6 flex-shrink-0 flex items-center justify-center bg-black/[0.06] border-r border-black/10 rounded-l-[4px]">
        <k.Icon className="w-3.5 h-3.5 text-black/55" strokeWidth={2} />
      </span>
      <span className="px-2 whitespace-nowrap overflow-hidden">{node.label}</span>
      {k.out && <span aria-hidden className={`${port} -right-[5px]`} />}
    </span>
  );
}

/** The function's code, floated over the page so the canvas's scroll area can't clip it. */
function CodePopover({ hovered }: { hovered: Hovered }) {
  const { node, rect } = hovered;
  const lines = node.code!.replace(/\n$/, '').split('\n');

  return (
    <FloatingPanel rect={rect} width={440} estimatedHeight={44 + lines.length * 19}>
      <div className="flex items-center gap-2 px-3 py-2 border-b border-line bg-surface text-xs">
        <FunctionSquare className="w-3.5 h-3.5 text-ink-3" strokeWidth={2} />
        <span className="font-medium text-ink">{node.label}</span>
        <span className="ml-auto text-ink-3 tabular-nums">{lines.length} lines</span>
      </div>
      <pre className="py-2 text-[11.5px] leading-[1.6] font-mono overflow-hidden">
        {lines.map((line, i) => {
          const comment = line.trimStart().startsWith('//');
          return (
            <span key={i} className="flex">
              <span aria-hidden className="w-8 pr-2.5 text-right text-ink-3/60 select-none flex-shrink-0 tabular-nums">{i + 1}</span>
              <span className={`pr-3 whitespace-pre ${comment ? 'text-ink-3' : 'text-ink'}`}>{line || ' '}</span>
            </span>
          );
        })}
      </pre>
    </FloatingPanel>
  );
}

/** A Node-RED style flow: freely placed nodes, curved wires, optional flow tabs and a footnote. */
export function FlowGraph({ flow: f, tabs, note }: { flow: Flow; tabs?: string[]; note?: string }) {
  const byId = new Map(f.nodes.map((n) => [n.id, n]));
  const width = Math.max(...f.nodes.map((n) => n.x + nodeWidth(n.label))) + PAD;
  const height = Math.max(...f.nodes.map((n) => n.y + NODE_H)) + PAD;
  const [hovered, setHovered] = useState<Hovered | null>(null);

  // Shrink the canvas to fit its container (down to 60%), so it rarely needs its own sideways scroll.
  const fitRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const full = width + PAD;
  useLayoutEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const fit = () => setScale(Math.max(0.6, Math.min(1, el.clientWidth / full)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [full]);

  // A scroll moves the node away from the popover, so just hide it.
  useEffect(() => {
    if (!hovered) return;
    const hide = () => setHovered(null);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => {
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
    };
  }, [hovered]);

  return (
    <div className="rounded-2xl border border-line overflow-hidden bg-canvas shadow-sm">
      {tabs && (
        <div className="flex overflow-x-auto border-b border-line bg-surface text-xs">
          {tabs.map((t, i) => (
            <span key={t} className={`px-3 py-2 whitespace-nowrap border-r border-line ${i === 0 ? 'bg-[#fafafa] text-ink font-medium' : 'text-ink-3'}`}>
              {t}
            </span>
          ))}
        </div>
      )}
      <div
        ref={fitRef}
        className="overflow-x-auto"
        style={{ backgroundColor: '#fafafa', backgroundImage: 'radial-gradient(#dcdcdc 1px, transparent 1px)', backgroundSize: '14px 14px' }}
      >
        <div style={{ width: full * scale, height: (height + PAD) * scale, margin: '0 auto' }}>
          <div className="relative origin-top-left" style={{ width: full, height: height + PAD, transform: scale < 1 ? `scale(${scale})` : undefined }}>
            <div className="absolute" style={{ left: PAD, top: PAD, width, height }}>
              <svg aria-hidden className="absolute inset-0 overflow-visible" width={width} height={height} fill="none">
                {f.wires.map(([a, b]) => {
                  const s = byId.get(a)!;
                  const t = byId.get(b)!;
                  const x1 = s.x + nodeWidth(s.label) + 4;
                  const y1 = s.y + NODE_H / 2;
                  const x2 = t.x - 4;
                  const y2 = t.y + NODE_H / 2;
                  const dx = Math.max(30, Math.abs(x2 - x1) / 2);
                  return <path key={`${a}-${b}`} d={`M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`} stroke="#999" strokeWidth="1.5" />;
                })}
              </svg>
              {f.nodes.map((n) => (
                <NodeBox key={n.id} node={n} onShow={setHovered} onHide={() => setHovered(null)} />
              ))}
            </div>
          </div>
        </div>
      </div>
      {(note || f.nodes.some((n) => n.code)) && (
        <p className="px-4 py-2.5 border-t border-line bg-surface text-xs text-ink-3">
          {note}
          {note && f.nodes.some((n) => n.code) ? ' ' : ''}
          {f.nodes.some((n) => n.code) && <span>Hover a function node to see its code.</span>}
        </p>
      )}
      {hovered && <CodePopover hovered={hovered} />}
    </div>
  );
}
