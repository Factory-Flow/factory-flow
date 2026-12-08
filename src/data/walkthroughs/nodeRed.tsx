import { FlowGraph } from '../../components/compare/walkthrough/NodeRed';
import { flow } from '../../components/compare/walkthrough/flow';
import { MappingExample, type PointStep } from '../../components/gateway/StepVisuals';
import type { WalkthroughDefinition } from '../../components/compare/walkthrough/Walkthrough';

/* Node-RED vs Factory Flow Gateway at two scales: one press, then a plant of
 * 200 machines across three protocols. One machine is easy either way, so only the plant is shown. Node labels follow the real packages
 * (node-red-contrib-opcua, -modbus, -influxdb, node-red-node-email).
 * Machine counts are illustrative. */

/* Code shown when hovering each function node. Written to run as-is in a
 * Node-RED function node. Per-machine templates are identical apart from
 * their keys, which is the point. */
const code = {
  pressParse: (n: string) => `// OpcUa-Client read: msg.payload is the tag value
const v = Number(msg.payload);
if (!Number.isFinite(v)) {
    node.warn("press${n}: bad OPC UA value " + msg.payload);
    return null;
}
msg.payload = Math.trunc(v);
msg.machine = "press${n}";
return msg;`,

  rollover: (n: string) => `// press${n} uses a 16-bit counter: keep counting past 65,535
const raw = msg.payload;
let offset = context.get("offset") || 0;
const last = context.get("last");
if (last !== undefined && raw < last && last - raw > 30000) {
    offset += 65536;
    context.set("offset", offset);
}
context.set("last", raw);
msg.payload = raw + offset;
return msg;`,

  pressChecks: (n: string) => `const count = msg.payload;
const prev = flow.get("press${n}_prev");
const prevAt = flow.get("press${n}_prevAt");
const now = Date.now();
msg.valid = Number.isInteger(count) && count >= 0;
if (msg.valid && prev !== undefined && count < prev && count !== 0) {
    node.warn("press${n}: count went down " + prev + " -> " + count);
}
if (msg.valid && prev !== undefined) {
    const perMin = (count - prev) / ((now - prevAt) / 60000);
    if (perMin > 6000) node.warn("press${n}: too fast " + Math.round(perMin) + "/min");
}
flow.set("press${n}_prev", count);
flow.set("press${n}_prevAt", now);
return msg;`,

  millScale: (n: string) => `// Modbus-Read: msg.payload is an array of registers
// mill${n} stores the count as 32 bits across HR 0 (high) and HR 1 (low)
const [hi, lo] = msg.payload;
msg.payload = hi * 65536 + lo;
msg.machine = "mill${n}";
return msg;`,

  millChecks: (n: string) => `const count = msg.payload;
const prev = flow.get("mill${n}_prev");
if (!Number.isInteger(count) || count < 0) {
    node.error("mill${n}: invalid count " + count, msg);
    return null;
}
if (prev !== undefined && count < prev && count !== 0) {
    node.warn("mill${n}: count went down " + prev + " -> " + count);
}
flow.set("mill${n}_prev", count);
return msg;`,

  assyParse: (n: string) => String.raw`// topic: assy/${n}/status  payload: "count=1,234 pcs;state=RUN"
const m = /count=([\d,]+)/.exec(msg.payload);
if (!m) {
    node.warn("assy${n}: no count in " + msg.payload);
    return null;
}
msg.payload = Number(m[1].replace(/,/g, ""));
msg.machine = "assy${n}";
return msg;`,

  assyChecks: `// One checks node for every assembly machine, keyed by msg.machine
const key = msg.machine + "_prev";
const prev = flow.get(key);
const count = msg.payload;
if (!Number.isInteger(count) || count < 0) {
    node.error(msg.machine + ": invalid count " + count, msg);
    return null;
}
if (prev !== undefined && count < prev && count !== 0) {
    node.warn(msg.machine + ": count went down " + prev + " -> " + count);
}
flow.set(key, count);
return msg;`,

  batch: `// Collect points and write them to InfluxDB in batches of 500.
// Anything still buffered is lost if Node-RED restarts.
const buf = context.get("buf") || [];
buf.push({
    measurement: "production",
    fields: { [msg.field]: msg.payload },
    tags: { machine: msg.machine },
    timestamp: new Date(),
});
if (buf.length < 500) {
    context.set("buf", buf);
    return null;
}
context.set("buf", []);
msg.payload = buf;
return msg;`,

  formatAlert: String.raw`const src = msg.error.source;
msg.topic = "[Node-RED] " + (src.name || src.type) + " failed";
msg.payload = msg.error.message + "\n\nNode: " + src.id;
return msg;`,

  onDisconnect: `// The status node fires on every status change.
// Alert once when a connection goes red, reset when it recovers.
const key = "down_" + msg.status.source.id;
const down = msg.status.fill === "red";
if (!down) {
    flow.set(key, false);
    return null;
}
if (flow.get(key)) return null; // already alerted
flow.set(key, true);
msg.topic = "[Node-RED] " + msg.status.source.name + " disconnected";
msg.payload = "Status: " + msg.status.text;
return msg;`,
};

/* One tab of a plant-wide build: per-machine copies of the same logic, a
 * machine router, link nodes to a shared writer, and error/status alerting. */
/* Gateway's equivalent of the parse, rollover, and checks functions: built-in
 * steps on each data point, shown on hover of the mapping's badges. */
const standardChecks: PointStep[] = [
  { name: 'Allowed range', setting: 'Min 0 · Block' },
  { name: 'Never decreases', setting: 'Reset to 0 allowed · Warn' },
  { name: 'Maximum rate of change', setting: '≤ 6,000/min · Warn' },
  { name: 'Read succeeded', setting: 'Always on · Block' },
  { name: 'Is a whole number', setting: 'Always on · Block' },
];

const plant = (() => {
  const f = flow();

  // Press line over OPC UA: an inject polls each read, then parse, rollover, checks, validate.
  const press = (n: string, y: number) =>
    f.chain(0, y, [
      [`i${n}`, 'inject', 'every 1s'],
      [`o${n}`, 'opcua', `Press${n} Count`],
      [`p${n}`, 'function', `press${n} parse`, code.pressParse(n)],
      [`r${n}`, 'function', `press${n} rollover`, code.rollover(n)],
      [`c${n}`, 'function', `press${n} checks`, code.pressChecks(n)],
      [`s${n}`, 'switch', 'valid?'],
      [`t${n}`, 'change', 'to fields'],
      [`l${n}`, 'link-out', 'to db'],
    ]);
  press('01', 0);
  f.node('d01', 'debug', 'rejected', f.after('s01'), 42).wire('s01', 'd01');
  f.node('note', 'comment', 'press02: copied from press01, keys updated', f.after('o01'), 74);
  press('02', 108);
  f.node('d02', 'debug', 'rejected', f.after('s02'), 150).wire('s02', 'd02');

  // CNC cell over Modbus: combine the registers, drop repeats, check.
  const mill = (n: string, y: number) =>
    f.chain(0, y, [
      [`m${n}`, 'modbus', `Mill${n} FC3 @0`],
      [`k${n}`, 'function', `mill${n} scale`, code.millScale(n)],
      [`f${n}`, 'filter', 'on change'],
      [`q${n}`, 'function', `mill${n} checks`, code.millChecks(n)],
      [`u${n}`, 'change', 'to fields'],
      [`w${n}`, 'link-out', 'to db'],
    ]);
  mill('07', 206);
  mill('08', 256);

  // Assembly over MQTT: one wildcard topic, routed per machine, parsed, then one shared checks node.
  const y = 360;
  f.chain(0, y, [
    ['aq', 'mqtt-in', 'assy/+/status'],
    ['as', 'switch', 'by machine'],
  ]);
  const px = f.after('as');
  (['01', '02', '03'] as const).forEach((n, i) => {
    f.node(`ap${n}`, 'function', `assy${n} parse`, px, y - 44 + i * 44, code.assyParse(n)).wire('as', `ap${n}`);
  });
  f.chain(f.after('ap01'), y, [
    ['ac', 'function', 'assy checks', code.assyChecks],
    ['au', 'change', 'to fields'],
    ['al', 'link-out', 'to db'],
  ]);
  (['01', '02', '03'] as const).forEach((n) => f.wire(`ap${n}`, 'ac'));

  // Shared writer, plus alerting on errors and disconnects.
  const by = 470;
  f.chain(0, by, [
    ['li', 'link-in', 'to db'],
    ['b', 'function', 'batch 500', code.batch],
    ['db', 'influxdb-out', 'production'],
  ]);
  const ax = f.after('db') + 40;
  f.chain(ax, by, [
    ['ca', 'catch', 'all'],
    ['fa', 'function', 'format alert', code.formatAlert],
    ['em', 'email', 'maintenance@'],
  ]);
  f.chain(ax, by + 50, [
    ['st', 'status', 'opcua + mqtt'],
    ['dc', 'function', 'on disconnect', code.onDisconnect],
  ]).wire('dc', 'em');

  return f.done();
})();

export const nodeRedWalkthrough: WalkthroughDefinition = {
  title: "One machine is easy. A whole plant isn't.",
  intro:
    "Connecting one press with Node-RED is quick, and we'd say so. The hard part comes later: hundreds of machines from different vendors, speaking different protocols, all needing the same logic kept in sync.",
  alternative: {
    visual: (
      <FlowGraph
        flow={plant}
        tabs={['Press line', 'CNC cell', 'Assembly', 'Utilities', '+7 more']}
        note="One flow tab of eleven. The others repeat this pattern for 193 more machines."
      />
    ),
    caption:
      "Each protocol needs its own add-on node. Each machine needs its own copies of the parse, rollover, and check code. Then there's the wiring to store the data and raise alerts. That's 200 small programs to keep in sync.",
  },
  factoryFlow: {
    visual: (
      <MappingExample
        sources={[
          { logo: '/opcua-logo.png', name: 'OPC UA', address: 'ns=2;s=Press01.PartCount' },
          { logo: '/modbus-logo.svg', name: 'Modbus TCP', address: '10.0.6.17 · HR 40001' },
          { logo: '/mqtt-logo.svg', name: 'MQTT', address: 'assy01/status' },
        ]}
        points={[
          {
            id: 'press01',
            name: 'Part Count Total',
            machine: 'Press 01',
            field: 'part_count_total',
            start: 18240,
            more: 79,
            conversions: [{ name: 'Counter rollover', setting: '16-bit' }],
            checks: standardChecks,
          },
          {
            id: 'mill07',
            name: 'Part Count Total',
            machine: 'Mill 07',
            field: 'part_count_total',
            start: 412,
            more: 69,
            conversions: [{ name: 'Counter rollover', setting: '32-bit' }],
            checks: standardChecks,
          },
          {
            id: 'assy01',
            name: 'Part Count Total',
            machine: 'Assembly 01',
            field: 'part_count_total',
            start: 7715,
            more: 49,
            conversions: [
              { name: 'Regex extract', setting: 'count=([\\d,]+)' },
              { name: 'Extract number', setting: 'text → number' },
            ],
            checks: standardChecks,
          },
        ]}
      />
    ),
    caption:
      "Every address, whatever the protocol, is mapped to a machine the same way, in one place. Parsing, rollover, and checks are built-in steps you switch on and set, instead of code. Hover a data point's badges to see them.",
  },
  points: [
    {
      label: 'Adding a different kind of machine',
      alternative: 'Find, install, and learn another contrib package, then write parsing for its data format.',
      factoryFlow: 'Pick the protocol from the list. Mapping, conversions, and checks work the same as every other source.',
    },
    {
      label: 'Keeping logic consistent',
      alternative: 'Parsing and checks live in function nodes copied per machine. A fix means finding every copy, or refactoring into subflows.',
      factoryFlow: "The same built-in conversions and checks everywhere, so there's no per-machine code to drift apart.",
    },
    {
      label: "Knowing what's broken",
      alternative: 'A status under each node, spread across many tabs. Plant-wide alerting is another flow you build.',
      factoryFlow: 'One connection list and one log for every source, filterable by level and source.',
    },
  ],
};
