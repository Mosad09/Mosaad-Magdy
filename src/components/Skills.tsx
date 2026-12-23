import { useMemo, useState } from 'react';
import { Compass, Database, LayoutGrid, Shield } from 'lucide-react';
import { portfolioData, type SkillPillar } from '../data/portfolio';

type PillarFilter = 'all' | SkillPillar['id'];

const PILLAR_ICONS = {
  layout: LayoutGrid,
  database: Database,
  shield: Shield,
  compass: Compass,
} as const;

const PILLAR_TABS: Array<{ id: PillarFilter; label: string }> = [
  { id: 'all', label: 'All Pillars (4)' },
  { id: 'frontend', label: 'Frontend & Full-Stack' },
  { id: 'backend', label: 'Backend & Cloud' },
  { id: 'security', label: 'Security & Auth' },
  { id: 'ops', label: 'Ops & QA' },
];

export function Skills() {
  const [filter, setFilter] = useState<PillarFilter>('all');

  const visiblePillars = useMemo(() => {
    if (filter === 'all') return portfolioData.skillPillars;
    return portfolioData.skillPillars.filter((pillar) => pillar.id === filter);
  }, [filter]);

  return (
    <section
      id="skills"
      className="py-16 sm:py-24 border-y"
      style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl" data-reveal>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] leading-[1.15] mb-3">
              Technical stack and operational disciplines.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              Tools and practices applied across production SaaS platforms, dual-PWA storefronts, and multi-shift enterprise operations.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter skill pillars"
            data-reveal
          >
            {PILLAR_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className="filter-tab h-10 px-3.5 rounded-lg text-xs sm:text-sm font-medium"
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className={`grid gap-5 ${visiblePillars.length === 1 ? 'grid-cols-1' : 'md:grid-cols-2'}`}>
          {visiblePillars.map((pillar, index) => {
            const Icon = PILLAR_ICONS[pillar.icon];
            const isGold = pillar.id === 'security' || pillar.id === 'ops';
            return (
              <div
                key={pillar.id}
                data-reveal
                style={{ '--reveal-delay': `${index * 60}ms` } as React.CSSProperties}
                className="surface-card surface-card-static rounded-2xl p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <span
                      className="size-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: isGold ? 'var(--gold-soft)' : 'var(--accent-soft)',
                        color: isGold ? 'var(--gold)' : 'var(--accent)',
                      }}
                    >
                      <Icon className="size-5" strokeWidth={1.65} aria-hidden="true" />
                    </span>
                    <h3 className="text-base sm:text-lg font-semibold tracking-tight">
                      {pillar.title}
                    </h3>
                  </div>
                  <span
                    className="font-mono-tech text-xs shrink-0"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    {pillar.skills.length}
                  </span>
                </div>

                <ul className="flex flex-wrap gap-2">
                  {pillar.skills.map((skill) => (
                    <li
                      key={skill}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-mono-tech border transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--ink)]"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--border)',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
