'use client';

import { useEffect, useRef } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'base',
  htmlLabels: true,
  themeVariables: {
    background: 'transparent',
    primaryColor: '#e2e8f0',
    primaryBorderColor: '#94a3b8',
    primaryTextColor: '#0f172a',
    lineColor: '#94a3b8',
    secondaryColor: '#f1f5f9',
    tertiaryColor: '#f8fafc',
  },
  flowchart: {
    wrappingWidth: 240,
  },
});

function fixDiagramOverflow(svg: SVGSVGElement) {
  svg.setAttribute('style', 'max-width: 100%; height: auto; overflow: visible;');
  svg.querySelectorAll<SVGElement>('g[style*="overflow"]').forEach((g) => {
    g.style.overflow = 'visible';
  });
  svg.querySelectorAll<SVGRectElement>('rect').forEach((r) => {
    if (r.getAttribute('style')?.includes('overflow')) {
      r.style.overflow = 'visible';
    }
  });
}

interface LessonContentProps {
  content: string;
}

export function LessonContent({ content }: LessonContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const mermaidElements = containerRef.current.querySelectorAll<HTMLElement>('.mermaid-source');
    mermaidElements.forEach((el, i) => {
      const code = el.textContent || '';
      const id = `mermaid-${Date.now()}-${i}`;
      const wrapper = el.parentElement;
      if (!wrapper) return;

      try {
        mermaid.render(id, code).then(({ svg }) => {
          const div = document.createElement('div');
          div.className = 'mermaid flex justify-center';
          div.innerHTML = svg;
          const svgEl = div.querySelector<SVGSVGElement>('svg');
          if (svgEl) fixDiagramOverflow(svgEl);
          wrapper.replaceWith(div);
        });
      } catch {
        wrapper.replaceWith(el);
      }
    });
  }, [content]);

  return (
    <>
      <style>{`
        .mermaid svg {
          max-width: 100%;
          height: auto;
        }
        .mermaid svg .label-container,
        .mermaid svg .nodeLabel,
        .mermaid svg .edgeLabel,
        .mermaid svg .label {
          white-space: normal !important;
          word-break: break-word;
          line-height: 1.4;
        }
        .mermaid svg foreignObject {
          overflow: visible !important;
        }
        .mermaid svg .cluster-label span {
          white-space: normal !important;
        }
      `}</style>
      <div
      ref={containerRef}
      className="prose prose-sm dark:prose-invert max-w-none
        prose-headings:text-foreground prose-headings:font-semibold
        prose-h2:text-lg prose-h3:text-base
        prose-p:text-foreground prose-p:leading-relaxed
        prose-a:text-accent prose-a:no-underline hover:prose-a:underline
        prose-strong:text-foreground
        prose-code:text-foreground prose-code:bg-surface prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
        prose-pre:bg-surface prose-pre:border prose-pre:border-border prose-pre:rounded-xl
        prose-table:text-foreground
        prose-th:bg-surface prose-th:border prose-th:border-border prose-th:px-4 prose-th:py-2.5 prose-th:text-left prose-th:font-semibold
        prose-td:border prose-td:border-border prose-td:px-4 prose-td:py-2.5
        prose-tr:even:bg-surface/50
        prose-blockquote:border-l-accent prose-blockquote:text-muted prose-blockquote:bg-surface prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:rounded-r-xl
        prose-li:text-foreground
        prose-hr:border-border"
      dangerouslySetInnerHTML={{ __html: content }}
    />
    </>
  );
}
