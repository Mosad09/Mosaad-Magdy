import { useMemo, useState } from 'react';
import {
  ExternalLink,
  Github,
  Images,
  Lock,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { portfolioData, type DemoKey, type Project, type ProjectCategory } from '../data/portfolio';
import { hasDemoVideo, mediaUrl } from '../lib/assets';

interface ProjectsProps {
  onOpenMedia: (project: Project, initialTab?: 'screenshots' | 'video') => void;
  onOpenDemo: (demoKey: DemoKey) => void;
}

const FILTER_OPTIONS: Array<{ id: ProjectCategory; label: string }> = [
  { id: 'all', label: 'All (5)' },
  { id: 'saas', label: 'SaaS & E-Commerce (3)' },
  { id: 'enterprise', label: 'Enterprise Ops & QA (2)' },
];

export function Projects({ onOpenMedia, onOpenDemo }: ProjectsProps) {
  const [filter, setFilter] = useState<ProjectCategory>('all');

  const visibleProjects = useMemo(() => {
    if (filter === 'all') return portfolioData.projects;
    return portfolioData.projects.filter((project) => project.category === filter);
  }, [filter]);

  return (
    <section
      id="projects"
      className="py-16 sm:py-24 border-y"
      style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl" data-reveal>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] leading-[1.15] mb-3">
              Production systems shipped and running.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              Five production builds across multi-tenant SaaS, Dual-PWA e-commerce, and anonymized enterprise QC/LiDAR operations tools.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter projects by category"
            data-reveal
          >
            {FILTER_OPTIONS.map((option) => (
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

        <div className="grid md:grid-cols-2 gap-5 sm:gap-6">
          {visibleProjects.map((project, index) => {
            const isFeatured = filter !== 'enterprise' && index === 0;
            const isEnterprise = project.category === 'enterprise';
            const videoAvailable = hasDemoVideo(project.slug);
            const coverSrc = mediaUrl(project.slug, 'cover.webp');

            return (
              <article
                key={project.slug}
                data-reveal
                style={{ '--reveal-delay': `${Math.min(index * 60, 240)}ms` } as React.CSSProperties}
                className={`surface-card rounded-2xl overflow-hidden flex flex-col ${
                  isFeatured ? 'md:col-span-2 lg:grid lg:grid-cols-12' : ''
                }`}
              >
                {/* Screenshot preview button */}
                <button
                  type="button"
                  onClick={() => onOpenMedia(project, 'screenshots')}
                  aria-label={`Open screenshots and case study for ${project.title}`}
                  className={`shot-frame group relative block w-full text-left overflow-hidden border-b focus-visible:outline-offset-[-3px] ${
                    isFeatured
                      ? 'lg:col-span-6 lg:border-b-0 lg:border-r aspect-[16/10] lg:aspect-auto lg:min-h-[340px]'
                      : 'aspect-[16/10]'
                  }`}
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <img
                    src={coverSrc}
                    alt={`${project.title} interface preview`}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover object-top transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.02]"
                  />
                  <span
                    className="absolute bottom-3 left-3 px-2.5 py-1.5 rounded-lg text-[11px] font-mono-tech font-medium inline-flex items-center gap-1.5 border backdrop-blur-sm"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--bg-elevated) 92%, transparent)',
                      color: 'var(--ink)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <Images className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>{project.screenshots.length} views{videoAvailable ? ' · Video' : ''}</span>
                  </span>
                </button>

                {/* Card content */}
                <div
                  className={`p-5 sm:p-6 flex flex-col justify-between gap-5 ${
                    isFeatured ? 'lg:col-span-6 lg:p-7' : 'flex-1'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono-tech font-medium"
                        style={{
                          backgroundColor: isEnterprise ? 'var(--gold-soft)' : 'var(--accent-soft)',
                          color: isEnterprise ? 'var(--gold)' : 'var(--accent)',
                        }}
                      >
                        {isEnterprise ? (
                          <ShieldCheck className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        ) : null}
                        <span>{project.badge}</span>
                      </span>

                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-mono-tech"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {project.repoUrl ? (
                          <span>Open Source</span>
                        ) : (
                          <>
                            <Lock className="size-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                            <span>{project.repoLabel}</span>
                          </>
                        )}
                      </span>
                    </div>

                    <h3
                      className={`font-serif-display font-semibold tracking-tight leading-snug mb-1 ${
                        isFeatured ? 'text-2xl sm:text-[1.75rem]' : 'text-xl sm:text-2xl'
                      }`}
                    >
                      {project.title}
                    </h3>
                    <p
                      className="text-xs font-medium mb-3"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {project.subtitle}
                    </p>

                    <p
                      className="text-sm leading-relaxed mb-4"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {project.summary}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.slice(0, isFeatured ? 8 : 6).map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-1 rounded-md text-[11px] font-mono-tech border"
                          style={{
                            backgroundColor: 'var(--bg)',
                            borderColor: 'var(--border)',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          {tech}
                        </span>
                      ))}
                      {project.stack.length > (isFeatured ? 8 : 6) && (
                        <span
                          className="px-2 py-1 rounded-md text-[11px] font-mono-tech"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          +{project.stack.length - (isFeatured ? 8 : 6)} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div
                    className="pt-4 border-t flex flex-wrap items-center gap-2.5"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    {project.demoKey ? (
                      <button
                        type="button"
                        onClick={() => onOpenDemo(project.demoKey!)}
                        className="flex-1 sm:flex-none h-10 px-4 rounded-xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2"
                      >
                        <Play className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                        <span>Interactive Demo</span>
                      </button>
                    ) : project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-none h-10 px-4 rounded-xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2"
                      >
                        <span>Live Site</span>
                        <ExternalLink className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      </a>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => onOpenMedia(project, 'screenshots')}
                      className="flex-1 sm:flex-none h-10 px-4 rounded-xl btn-secondary text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2"
                    >
                      <Images className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>Case Study</span>
                    </button>

                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-10 px-3.5 rounded-xl btn-secondary text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5"
                      >
                        <Github className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        <span>Code</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
