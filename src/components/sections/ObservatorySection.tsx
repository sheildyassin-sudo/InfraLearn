'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Telescope,
  TrendingUp,
  Activity,
  Bell,
  Shield,
} from 'lucide-react';
import { SectionLayout } from '@/components/layout/SectionLayout';
import { cn } from '@/lib/utils/cn';

type TimeRange = '24h' | '7d' | '30d';

const timeRanges: TimeRange[] = ['24h', '7d', '30d'];

const metrics = [
  { label: 'API Calls', value: '847,291', change: '+12.3%', icon: Activity },
  { label: 'Active Users', value: '3,421', change: '+5.7%', icon: TrendingUp },
  { label: 'Response Time', value: '142ms', change: '-8.1%', icon: Telescope },
  { label: 'Error Rate', value: '0.02%', change: '-2.3%', icon: Shield },
];

const healthIndicators = [
  { label: 'API Gateway', status: 'healthy' as const },
  { label: 'Database Cluster', status: 'healthy' as const },
  { label: 'Cache Layer', status: 'degraded' as const },
  { label: 'Auth Service', status: 'healthy' as const },
  { label: 'File Storage', status: 'down' as const },
];

const logs = [
  { level: 'error', message: 'Storage node 4 unreachable', time: '2m ago' },
  { level: 'warn', message: 'Cache hit ratio below 80%', time: '8m ago' },
  { level: 'info', message: 'Deploy v2.14.3 rolled out', time: '18m ago' },
  { level: 'info', message: 'Rate limit adjusted for /api/v2', time: '1h ago' },
  { level: 'warn', message: 'SSL cert expires in 7 days', time: '2h ago' },
  { level: 'error', message: 'Webhook timeout on stripe', time: '3h ago' },
];

const chartData = [
  { label: 'Mon', value: 65 },
  { label: 'Tue', value: 72 },
  { label: 'Wed', value: 58 },
  { label: 'Thu', value: 84 },
  { label: 'Fri', value: 91 },
  { label: 'Sat', value: 76 },
  { label: 'Sun', value: 88 },
];

const barData = [
  { label: 'GET', value: 420 },
  { label: 'POST', value: 280 },
  { label: 'PUT', value: 120 },
  { label: 'DELETE', value: 45 },
  { label: 'PATCH', value: 30 },
];

function SimpleLineChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value));
  const points = data.map((d, i) => ({
    x: `${(i / (data.length - 1)) * 100}%`,
    y: `${((max - d.value) / max) * 100}%`,
  }));

  return (
    <div className="relative h-32">
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <polyline
          points={points
            .map((p) => {
              const x = (parseFloat(p.x) / 100) * 100;
              const y = parseFloat(p.y);
              return `${x},${y}`;
            })
            .join(' ')}
          fill="none"
          stroke="#C9A66B"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          className="drop-shadow-[0_0_6px_rgba(201,166,107,0.3)]"
        />
      </svg>
      <div className="absolute inset-0 flex items-end">
        {data.map((d, i) => (
          <div
            key={i}
            className="flex flex-1 flex-col items-center justify-end"
          >
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${(d.value / max) * 100}%` }}
              transition={{ duration: 0.8, delay: i * 0.05, ease: 'easeOut' }}
              className="w-full max-w-[16px] rounded-t-sm bg-[#C9A66B]/20"
            />
          </div>
        ))}
      </div>
      <div className="absolute bottom-0 left-0 right-0 flex justify-between">
        {data.map((d, i) => (
          <span key={i} className="text-[10px] text-[#BFC7D5]/30">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function SimpleBarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div className="flex h-32 items-end gap-2">
      {data.map((d, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: `${(d.value / max) * 100}%` }}
            transition={{ duration: 0.8, delay: i * 0.08, ease: 'easeOut' }}
            className="w-full rounded-t-sm"
            style={{
              background: `linear-gradient(to top, #C9A66B, #C9A66B/40)`,
            }}
          />
          <span className="text-[10px] text-[#BFC7D5]/30">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

const statusColors = {
  healthy: 'bg-[#1F6B66]',
  degraded: 'bg-[#C9A66B]',
  down: 'bg-red-500',
};

const logLevelColors: Record<string, string> = {
  error: 'text-red-400',
  warn: 'text-[#C9A66B]',
  info: 'text-[#BFC7D5]/60',
};

export function ObservatorySection() {
  const [timeRange, setTimeRange] = useState<TimeRange>('24h');

  return (
    <SectionLayout
      title="The Observatory"
      subtitle="Cosmic analytics · Monitoring the ether"
      icon={Telescope}
      rank="Specula Aeterna · Eternal Watchtower"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5 rounded-xl border border-[#1A1A1A] bg-[#111111]/50 p-1">
            {timeRanges.map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={cn(
                  'rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all duration-200',
                  timeRange === range
                    ? 'bg-[#C9A66B]/15 text-[#C9A66B]'
                    : 'text-[#BFC7D5]/40 hover:text-[#BFC7D5]'
                )}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            const isPositive = metric.change.startsWith('+');
            return (
              <div
                key={metric.label}
                className={cn(
                  'rounded-2xl border p-5',
                  'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm'
                )}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[#BFC7D5]/50">
                    {metric.label}
                  </span>
                  <Icon className="h-4 w-4 text-[#C9A66B]/60" />
                </div>
                <p className="text-2xl font-bold text-[#C9A66B]">
                  {metric.value}
                </p>
                <span
                  className={cn(
                    'mt-1 inline-block text-xs',
                    isPositive ? 'text-[#1F6B66]' : 'text-[#C9A66B]'
                  )}
                >
                  {metric.change}
                </span>
              </div>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div
            className={cn(
              'rounded-2xl border p-5 lg:col-span-2',
              'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm'
            )}
          >
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-[#BFC7D5]">
              Traffic Overview
            </h3>
            <SimpleLineChart data={chartData} />
          </div>

          <div
            className={cn(
              'rounded-2xl border p-5',
              'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm'
            )}
          >
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider text-[#BFC7D5]">
              Request Methods
            </h3>
            <SimpleBarChart data={barData} />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div
            className={cn(
              'rounded-2xl border p-5',
              'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm'
            )}
          >
            <div className="mb-5 flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#C9A66B]" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#BFC7D5]">
                System Health
              </h3>
            </div>
            <div className="space-y-3">
              {healthIndicators.map((indicator) => (
                <div
                  key={indicator.label}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm text-[#BFC7D5]/60">
                    {indicator.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#BFC7D5]/40 capitalize">
                      {indicator.status}
                    </span>
                    <span
                      className={cn(
                        'h-2 w-2 rounded-full',
                        statusColors[indicator.status]
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className={cn(
              'rounded-2xl border p-5',
              'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm'
            )}
          >
            <div className="mb-5 flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#C9A66B]" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#BFC7D5]">
                Recent Logs
              </h3>
            </div>
            <div className="space-y-1">
              {logs.map((log, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-[#1A1A1A]/50"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'text-xs font-medium uppercase',
                        logLevelColors[log.level]
                      )}
                    >
                      [{log.level}]
                    </span>
                    <span className="text-[#BFC7D5]/60">{log.message}</span>
                  </div>
                  <span className="text-xs text-[#BFC7D5]/30">{log.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SectionLayout>
  );
}
