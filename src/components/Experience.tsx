import { useMemo, useState } from 'react';
import { Building2, MapPin } from 'lucide-react';
import { portfolioData, type ExperienceFilter } from '../data/portfolio';

const ROLE_FILTERS: Array<{ id: ExperienceFilter; label: string }> = [
  { id: 'all', label: 'All Roles (6)' },
  { id: 'leadership', label: 'Leadership (3)' },
  { id: 'quality', label: 'Quality & Data Ops (3)' },
];

export function Experience() {
  const [filter, setFilter] = useState<ExperienceFilter>('all');
  const { experience } = portfolioData;

  const filteredRoles = useMemo(() => {
    if (filter === 'all') return experience.roles;
    return experience.roles.filter((role) => role.group === filter);
  }, [experience.roles, filter]);

  return (
    <section id="experience" className="py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div data-reveal>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] leading-[1.15] mb-3">
              Career progression at one company.
            </h2>
            <div
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm"
              style={{ color: 'var(--ink-secondary)' }}
            >
              <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--ink)' }}>
                <Building2 className="size-4 shrink-0" style={{ color: 'var(--accent)' }} strokeWidth={1.75} aria-hidden="true" />
                {experience.company}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 shrink-0" style={{ color: 'var(--ink-muted)' }} strokeWidth={1.75} aria-hidden="true" />
                {experience.location}
              </span>
              <span style={{ color: 'var(--ink-muted)' }}>{experience.mode}</span>
            </div>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter career roles"
            data-reveal
          >
            {ROLE_FILTERS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={filter === option.id}
                onClick={() => setFilter(option.id)}
                className="filter-tab h-10 px-3.5 rounded-lg text-xs sm:text-sm font-medium"
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <ol className="relative pl-6 sm:pl-8 space-y-5">
          <span
            className="absolute left-[7px] top-3 bottom-3 w-px"
            style={{ backgroundColor: 'var(--border-strong)' }}
            aria-hidden="true"
          />

          {filteredRoles.map((role, index) => (
            <li
              key={role.title}
              data-reveal
              style={{ '--reveal-delay': `${Math.min(index * 50, 220)}ms` } as React.CSSProperties}
              className="relative"
            >
              <span
                className="absolute -left-[22px] sm:-left-[30px] top-6 size-3.5 rounded-full border-2"
                style={{
                  backgroundColor: role.current ? 'var(--accent)' : 'var(--bg)',
                  borderColor: role.current ? 'var(--accent)' : 'var(--border-strong)',
                }}
                aria-hidden="true"
              />

              <article className="surface-card surface-card-static rounded-2xl p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-base sm:text-lg font-semibold tracking-tight">
                        {role.title}
                      </h3>
                      {role.current && (
                        <span
                          className="px-2 py-0.5 rounded-md text-[11px] font-mono-tech font-medium"
                          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                        >
                          Current
                        </span>
                      )}
                    </div>
                    <p
                      className="text-xs font-medium"
                      style={{ color: role.group === 'leadership' ? 'var(--gold)' : 'var(--ink-muted)' }}
                    >
                      {role.groupLabel}
                    </p>
                  </div>

                  <time
                    className="font-mono-tech text-xs shrink-0 pt-0.5"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    {role.period}
                  </time>
                </div>

                <ul className="space-y-2 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {role.highlights.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 size-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: 'var(--accent)' }}
                        aria-hidden="true"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
