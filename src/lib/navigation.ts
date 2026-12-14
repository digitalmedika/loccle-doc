import type { MarkdownInstance } from 'astro';
import {
  BookOpen,
  Download,
  Rocket,
  Layers,
  Box,
  Cpu,
  Radio,
  Wrench,
  Network,
  Plug,
  Workflow,
  Database,
  CalendarClock,
  SquareTerminal,
  SlidersHorizontal,
  ShieldCheck,
  Clock3,
  Timer,
  Command,
  Braces,
  LifeBuoy,
  Terminal,
} from '@lucide/astro';

type Content = MarkdownInstance<{ description: string; title?: string }>;
const docs = import.meta.glob<Content>('../docs/**/*.md', { eager: true });

function page(slug: string, label: string, icon: typeof Box) {
  const doc = docs[`../docs/${slug || 'index'}.md`];
  if (!doc) throw new Error(`Missing content for ${label}`);
  return {
    slug,
    label,
    icon,
    href: slug ? `/${slug}/` : '/',
    doc,
    title: doc.frontmatter.title || label,
    description: doc.frontmatter.description,
  };
}

export const groups = [
  {
    name: 'Getting started',
    pages: [
      page('', 'Introduction', BookOpen),
      page('installation', 'Installation', Download),
      page('quickstart', 'Quickstart', Rocket),
      page('concepts', 'Core concepts', Layers),
    ],
  },
  {
    name: 'Loccle SDK',
    pages: [
      page('sdk/agent', 'Agents', Box),
      page('sdk/provider', 'Models & providers', Cpu),
      page('sdk/streaming', 'Streaming & events', Radio),
      page('sdk/tools', 'Tools', Wrench),
      page('sdk/spawn-agent', 'Sub-agents', Network),
      page('sdk/mcp', 'MCP servers', Plug),
      page('sdk/hooks', 'Hooks & plugins', Workflow),
      page('sdk/sessions', 'Sessions & storage', Database),
      page('sdk/automation', 'Automation & scheduler', CalendarClock),
    ],
  },
  {
    name: 'Loccle CLI',
    pages: [
      page('cli/usage', 'CLI overview', SquareTerminal),
      page('cli/configuration', 'Configuration', SlidersHorizontal),
      page('cli/mode', 'Modes & permissions', ShieldCheck),
      page('cli/history', 'History & checkpoints', Clock3),
      page('cli/headless', 'Headless mode', Terminal),
      page('cli/schedule', 'Scheduled runs', Timer),
    ],
  },
  {
    name: 'Reference',
    pages: [
      page('reference/api', 'SDK API', Braces),
      page('reference/commands', 'Commands & shortcuts', Command),
      page('reference/troubleshooting', 'Troubleshooting', LifeBuoy),
    ],
  },
];
export const pages = groups.flatMap(({ name, pages }) => pages.map((p) => ({ ...p, group: name })));
export type Page = (typeof pages)[number];
export const repo = 'https://github.com/digitalmedika/loccle';
