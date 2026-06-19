'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Image,
  Film,
  Box,
  Palette,
  Star,
  Eye,
} from 'lucide-react';
import React from 'react';
import { SectionLayout } from '@/components/layout/SectionLayout';
import { cn } from '@/lib/utils/cn';

type ArtType = 'illustration' | '3d' | 'design' | 'video';
type FilterType = 'all' | ArtType;

const filters: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'illustration', label: 'Illustrations' },
  { id: '3d', label: '3D' },
  { id: 'design', label: 'Design' },
  { id: 'video', label: 'Video' },
];

interface Artwork {
  id: string;
  title: string;
  type: ArtType;
  date: string;
  gradient: string;
  featured?: boolean;
}

const artworks: Artwork[] = [
  { id: '1', title: 'Chrono-Spatial Rift', type: 'illustration', date: '2026-05-14', gradient: 'from-[#5C418D] via-[#103B5E] to-[#1F6B66]', featured: true },
  { id: '2', title: 'The Fool\'s Ascension', type: '3d', date: '2026-05-10', gradient: 'from-[#C9A66B] via-[#5C418D] to-[#111111]' },
  { id: '3', title: 'Void Architecture', type: 'design', date: '2026-05-07', gradient: 'from-[#103B5E] via-[#1F6B66] to-[#080808]' },
  { id: '4', title: 'Ethereal Pulse', type: 'video', date: '2026-05-01', gradient: 'from-[#C9A66B]/80 to-[#5C418D]/80' },
  { id: '5', title: 'Neon Grimoire', type: 'illustration', date: '2026-04-28', gradient: 'from-[#1F6B66] via-[#103B5E] to-[#080808]' },
  { id: '6', title: 'Astral Forge', type: '3d', date: '2026-04-22', gradient: 'from-[#5C418D] via-[#C9A66B]/50 to-[#1A1A1A]' },
  { id: '7', title: 'Sigil Cascade', type: 'design', date: '2026-04-15', gradient: 'from-[#C9A66B]/60 via-[#1F6B66] to-[#103B5E]' },
  { id: '8', title: 'The Observatory Dream', type: 'video', date: '2026-04-08', gradient: 'from-[#111111] via-[#103B5E] to-[#C9A66B]/30' },
];

const typeIcons: Record<ArtType, typeof Image> = {
  illustration: Image,
  '3d': Box,
  design: Palette,
  video: Film,
};

const typeLabels: Record<ArtType, string> = {
  illustration: 'Illustration',
  '3d': '3D Render',
  design: 'Design',
  video: 'Video',
};

export function GallerySection() {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = artworks.filter(
    (art) => activeFilter === 'all' || art.type === activeFilter
  );

  const featured = artworks.find((a) => a.featured);
  const nonFeatured = filtered.filter((a) => a.id !== featured?.id);

  const selectedArtwork = selectedId
    ? artworks.find((a) => a.id === selectedId)
    : null;

  return (
    <SectionLayout
      title="The Gallery"
      subtitle="Museum of masterpieces · Visual archive"
      icon={Image}
      rank="Pinacotheca Arcana · Gallery of Wonders"
    >
      <div className="space-y-6">
        <div className="flex gap-1.5 overflow-x-auto rounded-xl border border-[#1A1A1A] bg-[#111111]/50 p-1">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={cn(
                'whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider transition-all duration-200',
                activeFilter === f.id
                  ? 'bg-[#C9A66B]/15 text-[#C9A66B]'
                  : 'text-[#BFC7D5]/40 hover:text-[#BFC7D5]'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {featured && (activeFilter === 'all' || activeFilter === featured.type) && (
          <motion.div
            layoutId={featured.id}
            onClick={() => setSelectedId(featured.id)}
            className={cn(
              'group relative cursor-pointer overflow-hidden rounded-2xl border',
              'border-[#C9A66B]/20 bg-[#111111]/80 backdrop-blur-sm',
              'transition-all duration-300 hover:border-[#C9A66B]/40 hover:shadow-[0_0_40px_-8px_rgba(201,166,107,0.2)]'
            )}
          >
            <div
              className={cn(
                'flex h-56 items-center justify-center bg-gradient-to-br',
                featured.gradient
              )}
            >
              <div className="flex flex-col items-center gap-2 opacity-50 transition-opacity group-hover:opacity-70">
                <Star className="h-8 w-8 text-white/80" />
                <span className="rounded-full border border-white/20 px-3 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white/60">
                  Featured
                </span>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#080808] via-[#080808]/80 to-transparent p-5 pt-12">
              <h3 className="text-lg font-semibold text-[#BFC7D5] group-hover:text-[#C9A66B] transition-colors duration-200">
                {featured.title}
              </h3>
              <div className="mt-1 flex items-center gap-3">
                <span className="text-xs text-[#BFC7D5]/40">{featured.date}</span>
                <span className="text-xs text-[#C9A66B]/60">{typeLabels[featured.type]}</span>
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {nonFeatured.map((artwork) => {
            const Icon = typeIcons[artwork.type];
            return (
              <motion.div
                key={artwork.id}
                layoutId={artwork.id}
                onClick={() => setSelectedId(artwork.id)}
                className={cn(
                  'group relative cursor-pointer overflow-hidden rounded-2xl border',
                  'border-[#1A1A1A] bg-[#111111]/80 backdrop-blur-sm',
                  'transition-all duration-300 hover:border-[#C9A66B]/30 hover:shadow-[0_0_30px_-5px_rgba(201,166,107,0.12)]'
                )}
              >
                <div
                  className={cn(
                    'flex h-40 items-center justify-center bg-gradient-to-br transition-transform duration-500 group-hover:scale-105',
                    artwork.gradient
                  )}
                >
                  <Icon className="h-8 w-8 text-white/40 transition-all group-hover:scale-110 group-hover:text-white/60" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#080808] via-[#080808]/80 to-transparent p-4 pt-10">
                  <h3 className="text-sm font-semibold text-[#BFC7D5] group-hover:text-[#C9A66B] transition-colors duration-200">
                    {artwork.title}
                  </h3>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-[11px] text-[#BFC7D5]/40">
                      {artwork.date}
                    </span>
                    <span className="text-[11px] text-[#C9A66B]/50">
                      {typeLabels[artwork.type]}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedArtwork && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
            onClick={() => setSelectedId(null)}
          >
            <motion.div
              layoutId={selectedArtwork.id}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                'w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl',
                'border-[#C9A66B]/20 bg-[#111111]'
              )}
            >
              <div
                className={cn(
                  'flex h-64 items-center justify-center bg-gradient-to-br sm:h-80',
                  selectedArtwork.gradient
                )}
              >
                <div className="flex flex-col items-center gap-3">
                  {React.createElement(typeIcons[selectedArtwork.type], {
                    className: 'h-12 w-12 text-white/50',
                  })}
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-[#BFC7D5]">
                      {selectedArtwork.title}
                    </h2>
                    <div className="mt-2 flex items-center gap-3">
                      <span className="text-sm text-[#BFC7D5]/40">
                        {selectedArtwork.date}
                      </span>
                      <span className="rounded-md border border-[#C9A66B]/20 bg-[#C9A66B]/10 px-2.5 py-0.5 text-xs font-medium text-[#C9A66B]">
                        {typeLabels[selectedArtwork.type]}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedId(null)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1A1A1A] text-[#BFC7D5]/40 transition-colors hover:text-[#BFC7D5]"
                  >
                    <span className="text-lg leading-none">×</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SectionLayout>
  );
}
