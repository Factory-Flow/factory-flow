/* Layout helpers for the Node-RED style FlowGraph. */

export type NodeKind =
  | 'inject'
  | 'mqtt-in'
  | 'opcua'
  | 'modbus'
  | 'function'
  | 'switch'
  | 'change'
  | 'filter'
  | 'join'
  | 'link-out'
  | 'link-in'
  | 'influxdb-out'
  | 'catch'
  | 'status'
  | 'email'
  | 'debug'
  | 'comment';

export const NODE_H = 28;
const GAP = 26;
export const PAD = 20;

/** Width a node needs for its label (12px text, icon block, padding). */
export const nodeWidth = (label: string) => Math.max(90, 24 + 16 + Math.ceil(label.length * 6.6));

export type PlacedNode = { id: string; kind: NodeKind; label: string; x: number; y: number; /** Shown on hover, for function nodes */ code?: string };
export type Flow = { nodes: PlacedNode[]; wires: [string, string][] };

/** Small builder: lay out chains left to right, add extra nodes and wires by id. */
export function flow() {
  const nodes: PlacedNode[] = [];
  const wires: [string, string][] = [];
  const api = {
    node(id: string, kind: NodeKind, label: string, x: number, y: number, code?: string) {
      nodes.push({ id, kind, label, x, y, code });
      return api;
    },
    /** Places nodes in a row from x at height y, wiring each to the next. */
    chain(x: number, y: number, items: [id: string, kind: NodeKind, label: string, code?: string][]) {
      let cx = x;
      items.forEach(([id, kind, label, code], i) => {
        nodes.push({ id, kind, label, x: cx, y, code });
        if (i > 0) wires.push([items[i - 1][0], id]);
        cx += nodeWidth(label) + GAP;
      });
      return api;
    },
    wire(from: string, to: string) {
      wires.push([from, to]);
      return api;
    },
    /** Right edge of a placed node, for positioning things after it. */
    after(id: string) {
      const n = nodes.find((m) => m.id === id)!;
      return n.x + nodeWidth(n.label) + GAP;
    },
    done(): Flow {
      return { nodes, wires };
    },
  };
  return api;
}

