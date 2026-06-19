'use client';

import { motion } from 'framer-motion';
import {
  Activity,
  Layers,
  Target,
  Radio,
  Clock,
  BarChart3,
} from 'lucide-react';
import { SectionLayout } from '@/components/layout/SectionLayout';
import { cn } from '@/lib/utils/cn';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' as const },
  },
};

const stats = [
  { label: 'Uptime', value: '99.97%', icon: Radio },
  { label: 'Projects', value: '47', icon: Layers },
  { label: 'Agents Active', value: '12', icon: Activity },
  { label: 'Experiments', value: '8', icon: BarChart3 },
];

const recentActivity = [
  { action: 'Agent Prometheus deployed', time: '2m ago', type: 'success' },
  { action: 'Experiment #1174 completed', time: '15m ago', type: 'success' },
  { action: 'Workshop build failed', time: '1h ago', type: 'error' },
  { action: 'Vault access granted', time: '2h ago', type: 'warning' },
  { action: 'Archives synced', time: '4h ago', type: 'default' },
];

const missions = [
  { name: 'Operation Veilbreaker', progress: 78, status: 'active' },
  { name: 'Project Chimera', progress: 42, status: 'active' },
  { name: 'The Atlas Protocol', progress: 95, status: 'active' },
  { name: 'Echo System Scan', progress: 100, status: 'completed' },
];

export function HallSection() {
  return (
    <SectionLayout
      title="The Hall"
      subtitle="Command center · Laboratory status overview"
      icon={Activity}
      rank="The Fool's Laboratory · Sequence 0"
    >
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-8"
      >
        <motion.div variants={itemVariants}>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className={cn(
                    'group relative overflow-hidden rounded-2xl border p-5',
                    'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm',
                    'transition-all duration-300 hover:border-[#C9A66B]/20'
                  )}
                >
                  <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-[#C9A66B]/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="relative">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs uppercase tracking-wider text-[#BFC7D5]/50">
                        {stat.label}
                      </span>
                      <Icon className="h-4 w-4 text-[#C9A66B]/60" />
                    </div>
                    <p className="text-2xl font-bold text-[#C9A66B]">
                      {stat.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-3">
          <motion.div variants={itemVariants} className="lg:col-span-2">
            <div
              className={cn(
                'rounded-2xl border p-6',
                'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm'
              )}
            >
              <div className="mb-5 flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#C9A66B]" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#BFC7D5]">
                  Recent Activity
                </h3>
              </div>
              <div className="space-y-1">
                {recentActivity.map((item, i) => (
                  <div
                    key={i}
                    className={cn(
                      'flex items-center justify-between rounded-lg px-3 py-2.5 text-sm',
                      'transition-colors duration-150 hover:bg-[#1A1A1A]/50'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn('h-1.5 w-1.5 rounded-full', {
                          'bg-[#1F6B66]': item.type === 'success',
                          'bg-[#C9A66B]': item.type === 'warning',
                          'bg-red-500': item.type === 'error',
                          'bg-[#BFC7D5]/30': item.type === 'default',
                        })}
                      />
                      <span className="text-[#BFC7D5]">{item.action}</span>
                    </div>
                    <span className="text-xs text-[#BFC7D5]/40">
                      {item.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants}>
            <div
              className={cn(
                'rounded-2xl border p-6',
                'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm'
              )}
            >
              <div className="mb-5 flex items-center gap-2">
                <Target className="h-4 w-4 text-[#C9A66B]" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#BFC7D5]">
                  Current Missions
                </h3>
              </div>
              <div className="space-y-5">
                {missions.map((mission, i) => (
                  <div key={i}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-sm text-[#BFC7D5]">
                        {mission.name}
                      </span>
                      <span
                        className={cn('text-xs', {
                          'text-[#1F6B66]':
                            mission.status === 'completed',
                          'text-[#C9A66B]': mission.status === 'active',
                        })}
                      >
                        {mission.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#1A1A1A]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${mission.progress}%` }}
                        transition={{
                          duration: 1,
                          delay: 0.3 + i * 0.1,
                          ease: 'easeOut',
                        }}
                        className={cn('h-full rounded-full', {
                          'bg-[#1F6B66]': mission.status === 'completed',
                          'bg-[#C9A66B]': mission.status === 'active',
                        })}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div variants={itemVariants}>
          <div
            className={cn(
              'rounded-2xl border p-6',
              'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm'
            )}
          >
            <div className="mb-5 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#C9A66B]" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#BFC7D5]">
                Laboratory Status
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              <div>
                <span className="text-xs text-[#BFC7D5]/50">System Load</span>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#1A1A1A]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '64%' }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className="h-full rounded-full bg-[#C9A66B]"
                  />
                </div>
                <span className="mt-1 block text-xs text-[#BFC7D5]/40">
                  64%
                </span>
              </div>
              <div>
                <span className="text-xs text-[#BFC7D5]/50">
                  Memory Usage
                </span>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#1A1A1A]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '42%' }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.1 }}
                    className="h-full rounded-full bg-[#103B5E]"
                  />
                </div>
                <span className="mt-1 block text-xs text-[#BFC7D5]/40">
                  42%
                </span>
              </div>
              <div>
                <span className="text-xs text-[#BFC7D5]/50">
                  Network Throughput
                </span>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#1A1A1A]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '81%' }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
                    className="h-full rounded-full bg-[#1F6B66]"
                  />
                </div>
                <span className="mt-1 block text-xs text-[#BFC7D5]/40">
                  81%
                </span>
              </div>
              <div>
                <span className="text-xs text-[#BFC7D5]/50">
                  Security Posture
                </span>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#1A1A1A]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '93%' }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                    className="h-full rounded-full bg-[#5C418D]"
                  />
                </div>
                <span className="mt-1 block text-xs text-[#BFC7D5]/40">
                  93%
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </SectionLayout>
  );
}
