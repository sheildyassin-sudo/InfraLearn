'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  ScrollText,
  Library,
  Search,
  FileText,
} from 'lucide-react';
import { SectionLayout } from '@/components/layout/SectionLayout';
import { cn } from '@/lib/utils/cn';

type DocumentType = 'grimoire' | 'scroll' | 'tome' | 'codex';
type Category = 'all' | DocumentType;

const categories: { id: Category; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'grimoire', label: 'Grimoires' },
  { id: 'scroll', label: 'Scrolls' },
  { id: 'tome', label: 'Tomes' },
  { id: 'codex', label: 'Codices' },
];

interface Document {
  id: string;
  title: string;
  type: DocumentType;
  date: string;
  status: 'sealed' | 'unlocked' | 'decrypting';
}

const documents: Document[] = [
  { id: '1', title: 'The Necronomicon Fragments', type: 'grimoire', date: '1887-03-15', status: 'sealed' },
  { id: '2', title: 'Alchemical Transmutation Vol. III', type: 'tome', date: '1642-11-02', status: 'unlocked' },
  { id: '3', title: 'Astral Projection Methods', type: 'scroll', date: '1290-08-21', status: 'unlocked' },
  { id: '4', title: 'Codex of Forgotten Runes', type: 'codex', date: '1523-05-09', status: 'decrypting' },
  { id: '5', title: 'The Emerald Tablet Commentaries', type: 'grimoire', date: '1720-01-30', status: 'unlocked' },
  { id: '6', title: 'Void Mathematics Primer', type: 'tome', date: '1998-12-11', status: 'sealed' },
  { id: '7', title: 'Etheric Resonance Studies', type: 'scroll', date: '1456-07-19', status: 'unlocked' },
  { id: '8', title: 'Chronomancy Cipher Index', type: 'codex', date: '1601-09-04', status: 'sealed' },
];

const typeIcons: Record<DocumentType, typeof BookOpen> = {
  grimoire: BookOpen,
  scroll: ScrollText,
  tome: Library,
  codex: FileText,
};

const typeColors: Record<DocumentType, string> = {
  grimoire: 'text-[#5C418D] border-[#5C418D]/30 bg-[#5C418D]/10',
  scroll: 'text-[#C9A66B] border-[#C9A66B]/30 bg-[#C9A66B]/10',
  tome: 'text-[#103B5E] border-[#103B5E]/30 bg-[#103B5E]/10',
  codex: 'text-[#1F6B66] border-[#1F6B66]/30 bg-[#1F6B66]/10',
};

const statusColors: Record<string, string> = {
  sealed: 'text-red-400 border-red-400/30 bg-red-400/10',
  unlocked: 'text-[#1F6B66] border-[#1F6B66]/30 bg-[#1F6B66]/10',
  decrypting: 'text-[#C9A66B] border-[#C9A66B]/30 bg-[#C9A66B]/10',
};

export function ArchivesSection() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filtered = documents.filter((doc) => {
    const matchesCategory =
      activeCategory === 'all' || doc.type === activeCategory;
    const matchesSearch = doc.title
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <SectionLayout
      title="The Archives"
      subtitle="Infinite library of forbidden knowledge"
      icon={Library}
      rank="Archivum Infinitum · Chamber of Records"
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A66B]/50" />
            <input
              type="text"
              placeholder="Search the archives..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={cn(
                'w-72 rounded-xl border bg-[#111111]/80 py-2.5 pl-10 pr-4 text-sm text-[#BFC7D5]',
                'border-[#C9A66B]/20 placeholder:text-[#BFC7D5]/30',
                'backdrop-blur-sm transition-all duration-200',
                'focus:border-[#C9A66B]/50 focus:outline-none focus:ring-2 focus:ring-[#C9A66B]/10'
              )}
            />
          </div>

          <div className="flex gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  'rounded-lg px-3.5 py-2 text-xs font-medium uppercase tracking-wider transition-all duration-200',
                  activeCategory === cat.id
                    ? 'bg-[#C9A66B]/15 text-[#C9A66B] border border-[#C9A66B]/30'
                    : 'text-[#BFC7D5]/50 hover:text-[#BFC7D5] border border-transparent hover:border-[#1A1A1A]'
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {filtered.length > 0 ? (
            <motion.div
              key={activeCategory + search}
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05 },
                },
              }}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {filtered.map((doc) => {
                const Icon = typeIcons[doc.type];
                return (
                  <motion.div
                    key={doc.id}
                    variants={{
                      hidden: { opacity: 0, y: 16 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.4, ease: 'easeOut' },
                      },
                    }}
                    onMouseEnter={() => setHoveredId(doc.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className={cn(
                      'group relative cursor-pointer overflow-hidden rounded-2xl border p-5',
                      'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm',
                      'transition-all duration-300',
                      'hover:border-[#C9A66B]/30 hover:shadow-[0_0_30px_-5px_rgba(201,166,107,0.15)]'
                    )}
                  >
                    <div
                      className={cn(
                        'pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-500',
                        'bg-gradient-to-b from-[#C9A66B]/5 to-transparent',
                        hoveredId === doc.id && 'opacity-100'
                      )}
                    />

                    <div className="relative">
                      <div className="mb-4 flex items-center justify-between">
                        <div
                          className={cn(
                            'rounded-lg border p-2',
                            typeColors[doc.type]
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <span
                          className={cn(
                            'rounded-md border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider',
                            statusColors[doc.status]
                          )}
                        >
                          {doc.status}
                        </span>
                      </div>

                      <h3 className="mb-2 text-sm font-semibold leading-snug text-[#BFC7D5] group-hover:text-[#C9A66B] transition-colors duration-200">
                        {doc.title}
                      </h3>

                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#BFC7D5]/40">
                          {doc.date}
                        </span>
                        <span className="text-[11px] uppercase tracking-wider text-[#C9A66B]/50">
                          {doc.type}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-24"
            >
              <motion.div
                animate={{
                  y: [0, -10, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="mb-6 flex gap-3"
              >
                {[BookOpen, ScrollText, Library, FileText].map((Icon, i) => (
                  <div
                    key={i}
                    className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C9A66B]/10 bg-[#111111]"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  >
                    <Icon className="h-6 w-6 text-[#C9A66B]/30" />
                  </div>
                ))}
              </motion.div>
              <p className="text-sm text-[#BFC7D5]/40">
                No documents found in the archives
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionLayout>
  );
}
