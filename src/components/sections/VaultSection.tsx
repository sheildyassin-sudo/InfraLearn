'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  Key,
  Lock,
  Eye,
  EyeOff,
  Plus,
  Fingerprint,
} from 'lucide-react';
import { SectionLayout } from '@/components/layout/SectionLayout';
import { cn } from '@/lib/utils/cn';

type SecureItemStatus = 'active' | 'expired';

interface SecureItem {
  id: string;
  name: string;
  type: 'API Key' | 'Credential' | 'Token' | 'Backup';
  value: string;
  created: string;
  status: SecureItemStatus;
}

const vaultItems: SecureItem[] = [
  { id: '1', name: 'Production API Key', type: 'API Key', value: 'sk-prod-j7s8d...aB3c', created: '2026-03-12', status: 'active' },
  { id: '2', name: 'Database Admin Credentials', type: 'Credential', value: 'admin**...**9f2k', created: '2026-01-05', status: 'active' },
  { id: '3', name: 'GitHub Deploy Token', type: 'Token', value: 'ghp_**...**Lm4q', created: '2026-04-20', status: 'active' },
  { id: '4', name: 'Legacy SSL Backup', type: 'Backup', value: 'bak-2025**...**ff91', created: '2025-11-30', status: 'expired' },
  { id: '5', name: 'Stripe Webhook Secret', type: 'Credential', value: 'whsec_**...**8p2k', created: '2026-02-18', status: 'active' },
  { id: '6', name: 'Vercel Deploy Token', type: 'Token', value: 'vct_**...**7h3n', created: '2026-04-01', status: 'expired' },
];

const typeIcons: Record<string, typeof Key> = {
  'API Key': Key,
  Credential: Fingerprint,
  Token: Lock,
  Backup: Shield,
};

const vaultStats = [
  { label: 'Total Items', value: '47' },
  { label: 'Encryption', value: 'AES-256' },
  { label: 'Last Access', value: '2m ago' },
];

export function VaultSection() {
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [newCredentialOpen, setNewCredentialOpen] = useState(false);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <SectionLayout
      title="The Vault"
      subtitle="Fortress of secrets · Encrypted storage"
      icon={Shield}
      rank="Cella Secretorum · Chamber of Secrets"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex gap-6">
            {vaultStats.map((stat) => (
              <div key={stat.label}>
                <span className="text-xs uppercase tracking-wider text-[#BFC7D5]/40">
                  {stat.label}
                </span>
                <p className="mt-0.5 text-sm font-semibold text-[#BFC7D5]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <button
            onClick={() => setNewCredentialOpen(true)}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium',
              'border-[#C9A66B]/30 bg-[#C9A66B]/10 text-[#C9A66B]',
              'transition-all duration-200 hover:bg-[#C9A66B]/20 hover:border-[#C9A66B]/50'
            )}
          >
            <Plus className="h-4 w-4" />
            New Credential
          </button>
        </div>

        <div className="space-y-3">
          {vaultItems.map((item, index) => {
            const Icon = typeIcons[item.type];
            const isRevealed = revealedIds.has(item.id);
            const masked = `${item.value.slice(0, 4)}${'•'.repeat(12)}${item.value.slice(-4)}`;
            const full = item.value;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className={cn(
                  'group rounded-2xl border p-4',
                  'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm',
                  'transition-all duration-200 hover:border-[#C9A66B]/15'
                )}
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C9A66B]/10 bg-[#C9A66B]/5">
                    <Icon className="h-4 w-4 text-[#C9A66B]/60" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-medium text-[#BFC7D5]">
                        {item.name}
                      </h3>
                      <span className={cn(
                        'rounded-md border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider',
                        item.type === 'API Key'
                          ? 'text-[#5C418D] border-[#5C418D]/30 bg-[#5C418D]/10'
                          : item.type === 'Credential'
                          ? 'text-[#103B5E] border-[#103B5E]/30 bg-[#103B5E]/10'
                          : item.type === 'Token'
                          ? 'text-[#C9A66B] border-[#C9A66B]/30 bg-[#C9A66B]/10'
                          : 'text-[#1F6B66] border-[#1F6B66]/30 bg-[#1F6B66]/10'
                      )}>
                        {item.type}
                      </span>
                      <span className={cn(
                        'rounded-md border px-2 py-0.5 text-[10px] font-medium',
                        item.status === 'active'
                          ? 'text-[#1F6B66] border-[#1F6B66]/30 bg-[#1F6B66]/10'
                          : 'text-red-400 border-red-400/30 bg-red-400/10'
                      )}>
                        {item.status}
                      </span>
                    </div>

                    <p className="mt-1 font-mono text-sm tracking-wider text-[#BFC7D5]/40">
                      {isRevealed ? full : masked}
                    </p>
                    <p className="mt-0.5 text-xs text-[#BFC7D5]/30">
                      Created: {item.created}
                    </p>
                  </div>

                  <button
                    onClick={() => toggleReveal(item.id)}
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-lg border transition-all duration-200',
                      'border-[#1A1A1A] text-[#BFC7D5]/40 hover:text-[#C9A66B] hover:border-[#C9A66B]/30 hover:bg-[#C9A66B]/5'
                    )}
                  >
                    {isRevealed ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {newCredentialOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={() => setNewCredentialOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              'w-full max-w-md rounded-2xl border p-6',
              'border-[#1A1A1A] bg-[#111111] shadow-2xl'
            )}
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C9A66B]/20 bg-[#C9A66B]/10">
                <Key className="h-5 w-5 text-[#C9A66B]" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-[#BFC7D5]">New Credential</h2>
                <p className="text-xs text-[#BFC7D5]/40">Add a new secret to the vault</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#BFC7D5]/60">Name</label>
                <input
                  type="text"
                  className="w-full rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#BFC7D5] placeholder:text-[#BFC7D5]/20 focus:border-[#C9A66B]/30 focus:outline-none focus:ring-2 focus:ring-[#C9A66B]/10"
                  placeholder="e.g. Stripe Live Secret"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#BFC7D5]/60">Type</label>
                <select className="w-full rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#BFC7D5] focus:border-[#C9A66B]/30 focus:outline-none focus:ring-2 focus:ring-[#C9A66B]/10">
                  <option>API Key</option>
                  <option>Credential</option>
                  <option>Token</option>
                  <option>Backup</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#BFC7D5]/60">Value</label>
                <input
                  type="password"
                  className="w-full rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#BFC7D5] placeholder:text-[#BFC7D5]/20 focus:border-[#C9A66B]/30 focus:outline-none focus:ring-2 focus:ring-[#C9A66B]/10 font-mono"
                  placeholder="Enter secret value"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setNewCredentialOpen(false)}
                className="flex-1 rounded-xl border border-[#1A1A1A] bg-transparent py-2.5 text-sm font-medium text-[#BFC7D5]/60 transition-colors hover:text-[#BFC7D5]"
              >
                Cancel
              </button>
              <button
                onClick={() => setNewCredentialOpen(false)}
                className={cn(
                  'flex-1 rounded-xl border py-2.5 text-sm font-medium transition-all',
                  'border-[#C9A66B]/30 bg-[#C9A66B]/10 text-[#C9A66B]',
                  'hover:bg-[#C9A66B]/20 hover:border-[#C9A66B]/50'
                )}
              >
                Store Secret
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </SectionLayout>
  );
}
