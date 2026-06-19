'use client';

import { motion } from 'framer-motion';
import {
  Wrench,
  Terminal,
  Code2,
  Box,
  GitBranch,
  Rocket,
  Cog,
} from 'lucide-react';
import { SectionLayout } from '@/components/layout/SectionLayout';
import { cn } from '@/lib/utils/cn';

type ProjectStatus = 'active' | 'draft' | 'archived';

interface Project {
  name: string;
  status: ProjectStatus;
  lastModified: string;
  tags: string[];
}

const projects: Project[] = [
  {
    name: 'neural-nexus-core',
    status: 'active',
    lastModified: '2h ago',
    tags: ['TypeScript', 'TensorFlow', 'GPU'],
  },
  {
    name: 'void-dashboard',
    status: 'active',
    lastModified: '5h ago',
    tags: ['Next.js', 'Tailwind', 'Framer'],
  },
  {
    name: 'cipher-protocol',
    status: 'draft',
    lastModified: '2d ago',
    tags: ['Rust', 'WebAssembly'],
  },
  {
    name: 'legacy-api-v2',
    status: 'archived',
    lastModified: '3mo ago',
    tags: ['Python', 'FastAPI'],
  },
];

const logs = [
  { level: 'info', message: 'Build pipeline initialized', time: '12:04:22' },
  { level: 'warn', message: 'Deprecated API route detected', time: '12:04:18' },
  { level: 'info', message: 'Module federation synced', time: '12:04:12' },
  { level: 'error', message: 'Test suite: 2 failures', time: '12:03:58' },
  { level: 'info', message: 'Deploy preview ready', time: '12:03:42' },
  { level: 'success', message: 'Build #1427 completed', time: '12:03:30' },
];

const statusStyles: Record<ProjectStatus, string> = {
  active:
    'text-[#1F6B66] border-[#1F6B66]/30 bg-[#1F6B66]/10',
  draft:
    'text-[#C9A66B] border-[#C9A66B]/30 bg-[#C9A66B]/10',
  archived:
    'text-[#BFC7D5]/40 border-[#1A1A1A] bg-[#1A1A1A]/50',
};

const logLevelStyles: Record<string, string> = {
  info: 'text-[#BFC7D5]/60',
  warn: 'text-[#C9A66B]',
  error: 'text-red-400',
  success: 'text-[#1F6B66]',
};

const quickActions = [
  { label: 'New Project', icon: Box },
  { label: 'Import', icon: Code2 },
  { label: 'Export', icon: GitBranch },
  { label: 'Deploy', icon: Rocket },
];

export function WorkshopSection() {
  return (
    <SectionLayout
      title="The Workshop"
      subtitle="Engineering lab · Forge of creation"
      icon={Wrench}
      rank="Officina Miraculorum · Workshop of Wonders"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                className={cn(
                  'group inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium',
                  'border-[#1A1A1A] bg-[#111111]/80 text-[#BFC7D5]',
                  'backdrop-blur-sm transition-all duration-200',
                  'hover:border-[#C9A66B]/30 hover:text-[#C9A66B] hover:bg-[#C9A66B]/5'
                )}
              >
                <Icon className="h-4 w-4 transition-transform group-hover:scale-110" />
                {action.label}
              </button>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
          className="grid gap-4 sm:grid-cols-2"
        >
          {projects.map((project) => (
            <div
              key={project.name}
              className={cn(
                'group rounded-2xl border p-5',
                'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm',
                'transition-all duration-300 hover:border-[#C9A66B]/20'
              )}
            >
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-[#BFC7D5] group-hover:text-[#C9A66B] transition-colors duration-200">
                    {project.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#BFC7D5]/40">
                    Modified {project.lastModified}
                  </p>
                </div>
                <span
                  className={cn(
                    'rounded-md border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider',
                    statusStyles[project.status]
                  )}
                >
                  {project.status}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[#1A1A1A]/80 px-2 py-0.5 text-[11px] text-[#BFC7D5]/50"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
          className={cn(
            'rounded-2xl border p-5',
            'border-[#1A1A1A] bg-[#0A0A0A] backdrop-blur-sm'
          )}
        >
          <div className="mb-4 flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#1F6B66]" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#BFC7D5]">
              Console Logs
            </h3>
            <span className="ml-auto text-[10px] text-[#BFC7D5]/30">
              build-session-1427
            </span>
          </div>

          <div className="space-y-0.5 font-mono text-xs">
            {logs.map((log, i) => (
              <div
                key={i}
                className="flex gap-3 rounded px-2 py-1 transition-colors hover:bg-[#1A1A1A]/50"
              >
                <span className="w-16 shrink-0 text-[#BFC7D5]/20">
                  {log.time}
                </span>
                <span
                  className={cn(
                    'w-14 shrink-0 uppercase',
                    logLevelStyles[log.level]
                  )}
                >
                  [{log.level}]
                </span>
                <span className="text-[#BFC7D5]/70">{log.message}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </SectionLayout>
  );
}
