import type { ReactNode } from 'react';
import { ClipboardList, Sparkles } from 'lucide-react';
import type { ComparisonRow } from '../components/compare/ComparisonPage';
import type { ToolLogo } from '../components/compare/types';
import NodeRedLogo from '../components/compare/NodeRedLogo';
import IgnitionLogo from '../components/compare/IgnitionLogo';
import VorneMark from '../components/compare/VorneMark';
import type { WalkthroughDefinition } from '../components/compare/walkthrough/Walkthrough';
import { nodeRedWalkthrough } from './walkthroughs/nodeRed';

export type ComparisonDefinition = {
  /** URL segment — page lives at /compare/{slug} */
  slug: string;
  toolName: string;
  logo: ToolLogo;
  title: ReactNode;
  /** One-line subtitle under the title */
  lead: string;
  /** Longer context paragraph shown below the header */
  intro: string;
  rows: ComparisonRow[];
  whenGoodTitle: string;
  whenGoodParagraphs: string[];
  /** Optional side-by-side build of one real task in both tools */
  walkthrough?: WalkthroughDefinition;
};

export const comparisons: ComparisonDefinition[] = [
  {
    slug: 'manual',
    toolName: 'Manual tracking',
    logo: { kind: 'icon', Icon: ClipboardList, color: 'text-amber-600', bg: 'bg-amber-500/10' },
    title: (
      <>
        Clipboards and spreadsheets work.{' '}
        <span className="text-ink-3">Until someone asks for last month's trend.</span>
      </>
    ),
    lead: "Factory Flow captures every cycle straight from the machine, so nobody has to write it down.",
    intro:
      "Timing cycles with a stopwatch and logging them to a spreadsheet is how a lot of shops get their first read on performance. Factory Flow Gateway automates that collection for any machine with a PLC, OPC UA, MQTT, or Modbus connection — and for the rest, you can log part counts directly through the Factory Flow API instead of a spreadsheet. Either way, it's cheap to start a spreadsheet — but every number in it cost someone time to write down, and every gap is a shift nobody can account for.",
    rows: [
      {
        label: 'Cycle time collection',
        alternative: { kind: 'no', text: 'An operator times parts with a stopwatch or clock and writes it down' },
        factoryFlow: { kind: 'yes', text: 'Captured automatically from the machine, every cycle' },
      },
      {
        label: 'Cost',
        alternative: { kind: 'partial', text: "Little to no software spend, but paid for in operator and supervisor time spent recording, entering, and crunching numbers" },
        factoryFlow: { kind: 'yes', text: "Published plans from $199 CAD/month. No added labor, the data collects itself." },
      },
      {
        label: 'Accuracy',
        alternative: { kind: 'no', text: 'Subject to human error, rounding, and missed entries' },
        factoryFlow: { kind: 'yes', text: 'Precise, timestamped data straight from the source' },
      },
      {
        label: 'OEE calculation',
        alternative: { kind: 'no', text: 'Manual formulas in a spreadsheet, usually recalculated after the shift' },
        factoryFlow: { kind: 'yes', text: 'Calculated live, the moment data comes in' },
      },
      {
        label: 'Downtime causes',
        alternative: { kind: 'partial', text: 'Remembered and reconstructed after the fact' },
        factoryFlow: { kind: 'yes', text: 'Captured automatically with a timestamp when it happens' },
      },
      {
        label: 'Real-time visibility',
        alternative: { kind: 'no', text: 'None — numbers show up after the shift, or the next morning' },
        factoryFlow: { kind: 'yes', text: "Live, as it's happening on the floor" },
      },
      {
        label: 'Multi-line / facility rollups',
        alternative: { kind: 'no', text: 'Manual aggregation across separate sheets' },
        factoryFlow: { kind: 'yes', text: 'Built in — compare lines and facilities from one view' },
      },
      {
        label: 'No PLC or sensor on a machine?',
        alternative: { kind: 'no', text: 'Still a stopwatch and a notebook' },
        factoryFlow: { kind: 'partial', text: 'Log counts straight through the Factory Flow API — same system as your automated machines, no spreadsheet' },
      },
      {
        label: 'Historical trends',
        alternative: { kind: 'partial', text: 'Scattered across files, versions, and whoever kept them' },
        factoryFlow: { kind: 'yes', text: 'Structured, queryable history with export on demand' },
      },
    ],
    whenGoodTitle: 'When manual tracking is still fine',
    whenGoodParagraphs: [
      "Manual logging isn't wrong — for a couple of machines, an intermittent process, or a shop that isn't ready to invest in a tool yet, a spreadsheet gets the job done without any setup at all.",
      "The costs show up as you grow: more machines means more time spent collecting and entering data, more room for a missed entry or a typo'd formula, and no real way to see what's happening until someone sits down and tallies it up. At that point, the labor spent maintaining the spreadsheet is often more expensive than automating the collection in the first place.",
    ],
  },
  {
    slug: 'node-red',
    toolName: 'Node-RED',
    logo: { kind: 'icon', Icon: NodeRedLogo, color: 'text-[#8F0000]', bg: 'bg-[#8F0000]/10' },
    title: (
      <>
        Node-RED is great for wiring things up.{' '}
        <span className="text-ink-3">It wasn't built to be your analytics platform.</span>
      </>
    ),
    lead: "Factory Flow Gateway does the connection work out of the box. No flows to build or maintain.",
    intro:
      "A lot of shops start production monitoring with a Node-RED flow pulling tags off the PLC into a dashboard. Factory Flow Gateway does that same connection work out of the box — it runs on your machine network, talks OPC UA, MQTT, and Modbus, and forwards the data to Factory Flow, no flow-building required. It's a solid way to prototype — but turning a hand-built flow into something your whole team relies on is a different job.",
    walkthrough: nodeRedWalkthrough,
    rows: [
      {
        label: 'Setup time',
        alternative: { kind: 'no', text: 'Weeks of building and wiring up flows, nodes, and dashboards' },
        factoryFlow: { kind: 'yes', text: 'Minutes — connect a machine and data starts flowing' },
      },
      {
        label: 'Cost',
        alternative: { kind: 'partial', text: "Free, open-source software, but paid for in engineering time to build and maintain flows, plus the server and database behind them" },
        factoryFlow: { kind: 'yes', text: "Published plans from $199 CAD/month. Direct machine connections with Gateway on Pro ($499 CAD/month)." },
      },
      {
        label: 'Connecting to machines',
        alternative: { kind: 'no', text: 'You wire up OPC UA, MQTT, or Modbus nodes yourself, flow by flow' },
        factoryFlow: { kind: 'yes', text: 'Factory Flow Gateway connects to OPC UA, MQTT, and Modbus sources out of the box — or log counts straight through the API' },
      },
      {
        label: 'OEE calculation',
        alternative: { kind: 'no', text: 'Custom function nodes you write and debug yourself' },
        factoryFlow: { kind: 'yes', text: 'Calculated automatically for every machine, live' },
      },
      {
        label: 'Alerting on thresholds',
        alternative: { kind: 'partial', text: 'Possible, but requires custom scripting in your flow' },
        factoryFlow: { kind: 'yes', text: 'Built in — set a threshold, get notified' },
      },
      {
        label: 'Multi-line / facility rollups',
        alternative: { kind: 'no', text: 'Manual aggregation across separate flows and dashboards' },
        factoryFlow: { kind: 'yes', text: 'Built in — compare lines and facilities from one view' },
      },
      {
        label: 'Who maintains it',
        alternative: { kind: 'no', text: 'Whoever built the flow — breaks silently when they leave or a node updates' },
        factoryFlow: { kind: 'yes', text: 'We do — maintained, supported, and versioned for you' },
      },
      {
        label: 'Historical data & export',
        alternative: { kind: 'partial', text: 'Depends on what database you wired up yourself' },
        factoryFlow: { kind: 'yes', text: 'Structured retention with export on demand' },
      },
      {
        label: 'Mobile / remote access',
        alternative: { kind: 'no', text: 'Usually none without extra work' },
        factoryFlow: { kind: 'yes', text: 'Web-based — check the floor from anywhere' },
      },
      {
        label: 'Access control',
        alternative: { kind: 'no', text: "Node-RED's editor has no real concept of roles or permissions" },
        factoryFlow: { kind: 'yes', text: 'Admin, Editor, and Viewer roles built in' },
      },
    ],
    whenGoodTitle: 'When Node-RED is still the right call',
    whenGoodParagraphs: [
      "Node-RED is a genuinely good tool, and we're not going to pretend otherwise. If you're prototyping a one-off integration, wiring a single test rig, or need a custom flow that bridges a protocol no off-the-shelf product supports, it's a reasonable place to start.",
      "Where it tends to break down is scale: a second line, a second facility, a new hire who didn't build the flow, or a manager who wants OEE trends going back six months. That's usually the point where a hand-built flow turns into a maintenance job nobody signed up for.",
    ],
  },
  {
    slug: 'ignition',
    toolName: 'Ignition',
    logo: { kind: 'icon', Icon: IgnitionLogo, color: 'text-[#F7901E]', bg: 'bg-[#F7901E]/10' },
    title: (
      <>
        Ignition can build almost anything.{' '}
        <span className="text-ink-3">That's also the problem.</span>
      </>
    ),
    lead: "Ignition is a platform you build on. Factory Flow is a product you can use on day one.",
    intro:
      "Ignition is a genuinely powerful SCADA and MES platform — unlimited tags and clients on a single server license, and no limit to what you can build with it. But it's a platform, not a product: every screen, calculation, and dashboard is something you or an integrator designs from scratch.",
    rows: [
      {
        label: 'What you get out of the box',
        alternative: { kind: 'no', text: 'A blank SCADA/MES platform — screens, tags, and logic are yours to design' },
        factoryFlow: { kind: 'yes', text: 'Production dashboards, OEE, and alerts ready on day one' },
      },
      {
        label: 'Cost',
        alternative: { kind: 'partial', text: "Perpetual, per-server license plus paid modules, plus engineering or integrator time to build every screen" },
        factoryFlow: { kind: 'yes', text: "Monthly subscription from $199 CAD, nothing to license or host. Gateway machine connections on Pro ($499 CAD/month)." },
      },
      {
        label: 'Setup time',
        alternative: { kind: 'no', text: 'A build project — typically a systems integrator or in-house engineer' },
        factoryFlow: { kind: 'yes', text: 'Minutes — connect a machine and data starts flowing' },
      },
      {
        label: 'Connecting to machines',
        alternative: { kind: 'partial', text: 'You configure OPC UA, MQTT, and other drivers yourself in the gateway' },
        factoryFlow: { kind: 'yes', text: 'Factory Flow Gateway connects to OPC UA, MQTT, and Modbus sources out of the box — or log counts manually through the API' },
      },
      {
        label: 'OEE & downtime out of the box',
        alternative: { kind: 'no', text: 'Not included — you build the logic yourself or buy a 3rd-party module' },
        factoryFlow: { kind: 'yes', text: 'Calculated automatically for every machine, live' },
      },
      {
        label: 'Ongoing maintenance',
        alternative: { kind: 'no', text: 'Yours — screens, scripts, and server upgrades are maintained in-house' },
        factoryFlow: { kind: 'yes', text: 'We do — maintained, supported, and versioned for you' },
      },
      {
        label: 'Multi-facility rollups',
        alternative: { kind: 'partial', text: 'Possible, but requires a gateway network you design and manage' },
        factoryFlow: { kind: 'yes', text: 'Built in — compare lines and facilities from one view' },
      },
      {
        label: 'Mobile / remote access',
        alternative: { kind: 'partial', text: 'Available via the Perspective module, which you design and build' },
        factoryFlow: { kind: 'yes', text: 'Web-based and ready to use — check the floor from anywhere' },
      },
      {
        label: 'Track record & ecosystem',
        alternative: { kind: 'yes', text: 'Decades in the field, a large module ecosystem, and deployments at companies like Shell and Johnson & Johnson' },
        factoryFlow: { kind: 'partial', text: "Newer platform — we're still building that track record" },
      },
    ],
    whenGoodTitle: 'When Ignition is still the right call',
    whenGoodParagraphs: [
      "If you need a fully custom SCADA system — tightly integrated with specific PLCs, historians, and control logic that no packaged product will ever cover — Ignition's flexibility is hard to beat. Plants with an in-house controls team or a trusted integrator get real value from building exactly what they need.",
      "The tradeoff is time and ownership: Ignition gives you the tools, not the dashboard. If what you actually want is OEE, downtime, and production visibility without a build project — and without owning a server, licenses, and a growing pile of custom screens — that's a different job, and usually a faster one.",
    ],
  },
  {
    slug: 'tulip',
    toolName: 'Tulip',
    logo: { kind: 'image', src: '/logos/tulip.png', alt: 'Tulip' },
    title: (
      <>
        Tulip lets you build almost any shop-floor app.{' '}
        <span className="text-ink-3">We built the one you actually need first.</span>
      </>
    ),
    lead: "Tulip is an app builder. Factory Flow is a monitoring product with nothing to design first.",
    intro:
      "Tulip is a no-code platform for frontline operations — work instructions, quality checks, andon, and yes, production tracking, if you build it. Factory Flow is narrower on purpose: it's a production monitoring and analytics product, not an app builder, so there's nothing to design before you can see your first dashboard.",
    rows: [
      {
        label: 'What it is',
        alternative: { kind: 'partial', text: 'A no-code platform for building frontline apps — work instructions, quality checks, andon, and more' },
        factoryFlow: { kind: 'yes', text: 'A focused production monitoring and analytics product' },
      },
      {
        label: 'Cost',
        alternative: { kind: 'no', text: "Custom, subscription-based quotes scaled to usage, not published" },
        factoryFlow: { kind: 'yes', text: "Published plans from $199 CAD/month, no sales call needed." },
      },
      {
        label: 'Setup time',
        alternative: { kind: 'no', text: 'No-code still means you design and build each app yourself' },
        factoryFlow: { kind: 'yes', text: 'Minutes — connect a machine and data starts flowing' },
      },
      {
        label: 'OEE & cycle time tracking',
        alternative: { kind: 'partial', text: 'Buildable with their app builder and IoT connections — not pre-built' },
        factoryFlow: { kind: 'yes', text: 'Calculated automatically for every machine, live' },
      },
      {
        label: 'Connecting to machines',
        alternative: { kind: 'partial', text: 'Configured per app, through their edge devices or IoT connectors' },
        factoryFlow: { kind: 'yes', text: 'Factory Flow Gateway connects to OPC UA, MQTT, and Modbus sources out of the box — or log counts manually through the API' },
      },
      {
        label: 'Best fit',
        alternative: { kind: 'partial', text: 'Teams that want to build custom shop-floor workflows and apps' },
        factoryFlow: { kind: 'yes', text: 'Teams that want production analytics without building anything' },
      },
      {
        label: 'Multi-facility rollups',
        alternative: { kind: 'partial', text: 'Supported, but depends on how your apps were built' },
        factoryFlow: { kind: 'yes', text: 'Built in — compare lines and facilities from one view' },
      },
      {
        label: 'Time to first dashboard',
        alternative: { kind: 'no', text: 'Depends on how much you build before anything is visible' },
        factoryFlow: { kind: 'yes', text: 'Live the moment your first machine connects' },
      },
      {
        label: 'Beyond monitoring',
        alternative: { kind: 'yes', text: 'Quality checks, training, andon, and work instructions — not just production data' },
        factoryFlow: { kind: 'no', text: "Focused on monitoring and analytics only — we don't build frontline app workflows" },
      },
    ],
    whenGoodTitle: 'When Tulip is still the right call',
    whenGoodParagraphs: [
      "If your bottleneck is paper work instructions, quality forms, or andon workflows that need to be built out and customized per station, Tulip's app builder is a legitimately strong fit — it's designed for exactly that kind of frontline app sprawl.",
      "Where it's a heavier lift is if all you actually want is to know how your machines are performing. No-code still means someone has to design the app, wire up the data, and maintain it as processes change. Factory Flow skips that step entirely for production monitoring and OEE.",
    ],
  },
  {
    slug: 'machinemetrics',
    toolName: 'MachineMetrics',
    logo: { kind: 'image', src: '/logos/machinemetrics.png', alt: 'MachineMetrics' },
    title: (
      <>
        MachineMetrics goes deep on CNC.{' '}
        <span className="text-ink-3">We cover the whole floor.</span>
      </>
    ),
    lead: "MachineMetrics goes deep on CNC. Factory Flow goes broad, with fast setup for any machine.",
    intro:
      "MachineMetrics is a strong, well-regarded platform if your plant runs on CNC and metalworking equipment — its controller-level integration goes deeper than most. Factory Flow takes a different angle: broad machine support and fast setup, so any manufacturer gets visibility without an enterprise sales process.",
    rows: [
      {
        label: 'Machine focus',
        alternative: { kind: 'yes', text: 'Deep CNC and metalworking controller integration — built for machine shops' },
        factoryFlow: { kind: 'partial', text: 'Works across any machine type, though without CNC-specific program and tool-level detail' },
      },
      {
        label: 'Cost',
        alternative: { kind: 'no', text: "Enterprise sales process, custom quotes, not published" },
        factoryFlow: { kind: 'yes', text: "Published plans from $199 CAD/month, no sales call needed." },
      },
      {
        label: 'Setup time',
        alternative: { kind: 'partial', text: 'Controller-level integration takes longer to configure per machine' },
        factoryFlow: { kind: 'yes', text: 'Minutes — connect a machine and data starts flowing' },
      },
      {
        label: 'Connecting to machines',
        alternative: { kind: 'yes', text: 'Purpose-built agents for CNC controllers' },
        factoryFlow: { kind: 'yes', text: "Factory Flow Gateway connects to OPC UA, MQTT, and Modbus sources on any machine — or log counts manually through the API where there's no connection at all" },
      },
      {
        label: 'OEE tracking',
        alternative: { kind: 'yes', text: 'Built in, with deep CNC-specific program and job data' },
        factoryFlow: { kind: 'yes', text: 'Built in, calculated live for every connected machine' },
      },
      {
        label: 'Mixed, non-CNC fleets',
        alternative: { kind: 'partial', text: 'Strongest on CNC — less purpose-built for general assembly or packaging lines' },
        factoryFlow: { kind: 'yes', text: 'Built for any machine that reports status, counts, or cycle data' },
      },
      {
        label: 'Multi-facility rollups',
        alternative: { kind: 'yes', text: 'Supported, with layered MES and CMMS tie-ins' },
        factoryFlow: { kind: 'yes', text: 'Built in — compare lines and facilities from one view' },
      },
      {
        label: 'Best fit',
        alternative: { kind: 'partial', text: 'CNC-heavy job shops needing deep controller and program-level detail' },
        factoryFlow: { kind: 'yes', text: 'Manufacturers of any kind wanting fast, team-wide visibility' },
      },
      {
        label: 'Track record',
        alternative: { kind: 'yes', text: 'Established CNC monitoring vendor with years of deployments in machine shops' },
        factoryFlow: { kind: 'partial', text: "Newer platform — we're still building that track record" },
      },
    ],
    whenGoodTitle: 'When MachineMetrics is still the right call',
    whenGoodParagraphs: [
      "If your plant is CNC-heavy and you want program-level, controller-specific detail — tool wear, feed rates, job-level cutting data — MachineMetrics has built deep expertise there that's worth taking seriously.",
      "Where it's less of a natural fit is a mixed fleet with CNC, assembly, packaging, and everything in between, or a smaller team that doesn't want to go through an enterprise sales and implementation process to get started. That's the gap Factory Flow is built to fill.",
    ],
  },
  {
    slug: 'vorne',
    toolName: 'Vorne',
    logo: { kind: 'icon', Icon: VorneMark, color: 'text-[#1070C0]', bg: 'bg-[#1070C0]/10' },
    title: (
      <>
        Vorne put a scoreboard on the line.{' '}
        <span className="text-ink-3">We put the whole floor on your screen.</span>
      </>
    ),
    lead: "The same real-time visibility, delivered as software instead of hardware on every machine.",
    intro:
      "Vorne's XL Productivity Appliances are a proven, decades-old way to show real-time performance on the line — a physical scoreboard, one per machine, reporting on-prem. Factory Flow takes the same goal — real-time visibility — and delivers it as software, without hardware to buy or install per machine.",
    rows: [
      {
        label: "How it's delivered",
        alternative: { kind: 'no', text: 'A physical scoreboard appliance you buy and install per machine' },
        factoryFlow: { kind: 'yes', text: 'Software only — connect a machine and data starts flowing' },
      },
      {
        label: 'Cost',
        alternative: { kind: 'no', text: "Hardware purchased upfront for every machine" },
        factoryFlow: { kind: 'yes', text: "Published plans from $199 CAD/month, no hardware to buy per machine." },
      },
      {
        label: 'Adding a new machine',
        alternative: { kind: 'no', text: 'Buy and install another appliance' },
        factoryFlow: { kind: 'yes', text: 'Connect it — no hardware purchase required' },
      },
      {
        label: 'Connecting to machines',
        alternative: { kind: 'no', text: 'One appliance wired to one machine' },
        factoryFlow: { kind: 'yes', text: 'Factory Flow Gateway runs once on your network and connects to many machines over OPC UA, MQTT, and Modbus — or log counts manually through the API' },
      },
      {
        label: 'Multi-facility rollups',
        alternative: { kind: 'no', text: 'Each appliance reports locally — rolling up across sites takes extra work' },
        factoryFlow: { kind: 'yes', text: 'Built in — compare lines and facilities from one view' },
      },
      {
        label: 'Remote / mobile access',
        alternative: { kind: 'no', text: 'Built around an on-the-floor display, not remote viewing' },
        factoryFlow: { kind: 'yes', text: 'Web-based — check the floor from anywhere' },
      },
      {
        label: 'Track record',
        alternative: { kind: 'yes', text: 'Decades in the market, proven and widely installed' },
        factoryFlow: { kind: 'partial', text: 'Newer, built for teams that want a cloud-first rollout' },
      },
      {
        label: 'Works without a network connection',
        alternative: { kind: 'yes', text: 'Runs standalone on the floor — no network or internet dependency to show live numbers' },
        factoryFlow: { kind: 'no', text: 'Depends on Gateway connectivity and, for cloud accounts, an internet connection' },
      },
    ],
    whenGoodTitle: 'When Vorne is still the right call',
    whenGoodParagraphs: [
      "If what you want is a physical, always-on scoreboard visible from the floor — no network dependency, no browser, nothing to log into — Vorne's appliance model is purpose-built for that, and it has a long track record of just working.",
      "Where it's a heavier lift is scale and flexibility: every machine needs its own hardware unit, rolling data up across lines or facilities takes extra work, and there's no way to check performance from your phone on the way into the plant. That's the gap a software-first platform like Factory Flow is built to close.",
    ],
  },
  {
    slug: 'grafana',
    toolName: 'Custom Grafana dashboards',
    logo: { kind: 'image', src: '/logos/grafana.svg', alt: 'Grafana' },
    title: (
      <>
        Grafana makes a great dashboard.{' '}
        <span className="text-ink-3">Someone still has to build everything behind it.</span>
      </>
    ),
    lead: "Grafana shows what you've already collected. Factory Flow collects it and turns it into OEE for you.",
    intro:
      "A lot of plants start production monitoring by wiring PLC tags into a time-series database with a custom collector script, then building Grafana panels on top. Factory Flow Gateway does that same connection work out of the box — OPC UA, MQTT, and Modbus in, dashboards and OEE out, no database or panel-building required. Grafana is a genuinely good visualization tool — it just only shows what you've already collected, structured, and queried yourself.",
    rows: [
      {
        label: 'Setup time',
        alternative: { kind: 'no', text: 'Weeks wiring up a collector, a time-series database, and dashboard panels' },
        factoryFlow: { kind: 'yes', text: 'Minutes — connect a machine and data starts flowing' },
      },
      {
        label: 'Cost',
        alternative: { kind: 'partial', text: "Grafana itself can be free, but you pay for the database, collector scripts, hosting, and the engineer who builds and maintains them" },
        factoryFlow: { kind: 'yes', text: "Published plans from $199 CAD/month. Direct machine connections with Gateway on Pro ($499 CAD/month)." },
      },
      {
        label: 'Connecting to machines',
        alternative: { kind: 'no', text: 'You write and maintain your own PLC/OPC UA/MQTT collector script' },
        factoryFlow: { kind: 'yes', text: 'Factory Flow Gateway connects to OPC UA, MQTT, and Modbus sources out of the box — or log counts straight through the API' },
      },
      {
        label: 'OEE calculation',
        alternative: { kind: 'no', text: 'Custom queries and math you write yourself in the dashboard' },
        factoryFlow: { kind: 'yes', text: 'Calculated automatically for every machine, live' },
      },
      {
        label: 'Downtime causes',
        alternative: { kind: 'partial', text: 'Only if you built a way to capture and tag them — most setups just show gaps' },
        factoryFlow: { kind: 'yes', text: 'Captured automatically with a timestamp when it happens' },
      },
      {
        label: 'Alerting on thresholds',
        alternative: { kind: 'partial', text: 'Possible with Grafana alerting, but you configure every rule and notification channel yourself' },
        factoryFlow: { kind: 'yes', text: 'Built in — set a threshold, get notified' },
      },
      {
        label: 'Who maintains it',
        alternative: { kind: 'no', text: 'Whoever built the stack — collector, database, and dashboards all break separately' },
        factoryFlow: { kind: 'yes', text: 'We do — maintained, supported, and versioned for you' },
      },
      {
        label: 'Multi-facility rollups',
        alternative: { kind: 'partial', text: 'Possible, but you design the queries and panels for every new line or site' },
        factoryFlow: { kind: 'yes', text: 'Built in — compare lines and facilities from one view' },
      },
      {
        label: 'Access control',
        alternative: { kind: 'partial', text: "Grafana has roles, but they're scoped to dashboards, not your production data model" },
        factoryFlow: { kind: 'yes', text: 'Admin, Editor, and Viewer roles built in' },
      },
      {
        label: 'Underlying stack',
        alternative: { kind: 'no', text: "Grafana is just the dashboard — you still own a database, a collector, and the glue between them" },
        factoryFlow: { kind: 'yes', text: 'One system — collection, storage, and dashboards included' },
      },
    ],
    whenGoodTitle: 'When a custom Grafana setup is still the right call',
    whenGoodParagraphs: [
      "If you already run Grafana for other systems, have a time-series database in place, and have someone on staff who likes building dashboards, there's real flexibility in wiring production data into that same stack — you control every panel and query.",
      "The cost shows up in who maintains it: a collector script, a database, and a set of hand-built panels are three separate things that can each break, and every new machine, line, or facility means more dashboards to build and keep up to date. That's usually the point where the time spent maintaining the stack costs more than the software it was built to avoid buying.",
    ],
  },
  {
    slug: 'ai-built',
    toolName: 'AI-built internal tools',
    logo: { kind: 'icon', Icon: Sparkles, color: 'text-violet-600', bg: 'bg-violet-500/10' },
    title: (
      <>
        AI can write the code in an afternoon.{' '}
        <span className="text-ink-3">Running it reliably for a year is a different job.</span>
      </>
    ),
    lead: "AI speeds up the first version. Factory Flow has already done the design, testing and upkeep that come after.",
    intro:
      "An AI-built internal tool — a dashboard someone built with Claude, Cursor, or ChatGPT pulling a few tags off a PLC — is a real, fast way to get a first look at a line, and we're not pretending otherwise. What AI speeds up is writing the first version. It doesn't do the design work of deciding what counts as downtime, the testing work of handling a sensor that drops out mid-shift, or the ongoing work of maintaining it as every new request gets prompted on top of the last — each one a little more code nobody fully reviewed, sitting on a foundation nobody originally designed for it. That's still a real job, and it compounds the longer the tool stays in use — Factory Flow has already put that time in.",
    rows: [
      {
        label: 'Setup time',
        alternative: { kind: 'yes', text: 'Genuinely fast — a prompt and an afternoon can get a first chart on screen' },
        factoryFlow: { kind: 'yes', text: 'Minutes — connect a machine and data starts flowing' },
      },
      {
        label: 'Cost',
        alternative: { kind: 'partial', text: "Cheap to build a first version, but paid for in ongoing developer time to test, secure, and maintain it, plus hosting" },
        factoryFlow: { kind: 'yes', text: "Published plans from $199 CAD/month. Direct machine connections with Gateway on Pro ($499 CAD/month)." },
      },
      {
        label: 'Connecting to machines',
        alternative: { kind: 'partial', text: 'Whatever the AI wired up for your specific PLC — untested against your other machines or protocols' },
        factoryFlow: { kind: 'yes', text: 'Factory Flow Gateway connects to OPC UA, MQTT, and Modbus sources out of the box — or log counts straight through the API' },
      },
      {
        label: 'Handling flaky sensors & missing data',
        alternative: { kind: 'no', text: "Whatever the first prompt happened to handle — a dropped connection can silently corrupt a shift's numbers" },
        factoryFlow: { kind: 'yes', text: 'Built to handle flaky connections and missing data without corrupting the record' },
      },
      {
        label: 'Downtime & OEE definitions',
        alternative: { kind: 'partial', text: 'Only as consistent as the prompt that defined them — easy to calculate differently line to line' },
        factoryFlow: { kind: 'yes', text: 'Calculated the same way, automatically, for every machine' },
      },
      {
        label: 'Testing against real failure modes',
        alternative: { kind: 'no', text: 'Tested against whatever data looked right when it was built — not a power blip, clock drift, or a sensor stuck mid-read' },
        factoryFlow: { kind: 'yes', text: 'Built and tested against sensor dropouts, network blips, and clock drift before it ships' },
      },
      {
        label: 'Who maintains it',
        alternative: { kind: 'no', text: "Whoever wrote the prompts — every new feature prompted on top makes the next change riskier, and whoever's left has to untangle it" },
        factoryFlow: { kind: 'yes', text: 'We do — maintained, supported, and versioned for you, with every update already designed and tested' },
      },
      {
        label: 'Access control & security',
        alternative: { kind: 'no', text: 'Usually one shared login, with secrets, encryption, and security review easy to skip entirely' },
        factoryFlow: { kind: 'yes', text: 'Admin, Editor, and Viewer roles, 2FA or SSO, encrypted secrets at rest, and TLS in transit' },
      },
      {
        label: 'Historical data & export',
        alternative: { kind: 'partial', text: 'Depends on whether anyone thought to build retention and export, and tested that it actually works' },
        factoryFlow: { kind: 'yes', text: 'Structured retention with export on demand' },
      },
      {
        label: 'Multi-line / facility rollups',
        alternative: { kind: 'partial', text: "Possible, but it's a new prompt, a new set of edge cases, and new testing for every line" },
        factoryFlow: { kind: 'yes', text: 'Built in — compare lines and facilities from one view' },
      },
    ],
    whenGoodTitle: 'When building it yourself still makes sense',
    whenGoodParagraphs: [
      "If you want a quick, disposable check on a single line — something to glance at this week, not run the plant on for the next three years — prompting your way to a dashboard is a genuinely reasonable way to get there fast, and there's nothing wrong with that.",
      "The cost shows up as that dashboard starts to matter: a second line, a sensor that drops out mid-shift and corrupts a day of data, a report that's wrong because downtime was defined slightly differently on two lines, or the person who built it moving on. It also compounds — every new feature requested after the first afternoon gets prompted on top of code nobody fully reviewed, on a foundation nobody originally designed for it, and each one makes the next change slower and riskier. AI makes the code faster to write — it doesn't remove the design and operational work that makes a monitoring system something the plant can actually depend on, and that's exactly the work Factory Flow has already done.",
    ],
  },
];

export function getComparisonBySlug(slug: string | undefined): ComparisonDefinition | undefined {
  if (!slug) return undefined;
  return comparisons.find((c) => c.slug === slug);
}
