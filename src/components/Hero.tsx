import { ArrowDownRight, Eye, FileDown, Github } from 'lucide-react';
import { portfolioData } from '../data/portfolio';

interface HeroProps {
  onDownloadCv: () => void;
  onOpenCvPreview: () => void;
}

export function Hero({ onDownloadCv, onOpenCvPreview }: HeroProps) {
  const { profile, kpis } = portfolioData;

  return (
    <section
      id="home"
      className="relative hero-surface pt-12 pb-16 sm:pt-20 sm:pb-24 border-b"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <div className="max-w-3xl">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-medium mb-6 border max-w-full"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent)',
              borderColor: 'color-mix(in srgb, var(--accent) 22%, transparent)',
            }}
          >
            <span
              className="size-2 rounded-full status-dot shrink-0"
              style={{ backgroundColor: 'var(--accent)' }}
              aria-hidden="true"
            />
            <span className="leading-snug">{profile.statusText}</span>
          </div>

          <h1 className="font-serif-display text-[2rem] sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.02em] leading-[1.1] mb-5 sm:mb-6">
            {profile.headline}
          </h1>

          <p
            className="text-base sm:text-lg leading-relaxed mb-8 max-w-[60ch]"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {profile.heroBio}
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-12 sm:mb-14">
            <button
              type="button"
              onClick={onDownloadCv}
              className="w-full sm:w-auto h-11 justify-center btn-primary px-5 sm:px-6 rounded-xl text-sm font-medium inline-flex items-center gap-2"
            >
              <FileDown className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Download ATS CV (PDF)</span>
            </button>

            <a
              href="#projects"
              className="flex-1 sm:flex-none h-11 justify-center btn-secondary px-5 rounded-xl text-sm font-medium inline-flex items-center gap-2"
            >
              <span>View Projects</span>
              <ArrowDownRight className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </a>

            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none h-11 justify-center btn-secondary px-5 rounded-xl text-sm font-medium inline-flex items-center gap-2"
            >
              <Github className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>GitHub</span>
            </a>

            <button
              type="button"
              onClick={onOpenCvPreview}
              className="w-full sm:w-auto h-11 justify-center px-3.5 rounded-xl text-sm font-medium inline-flex items-center gap-2 hover:underline"
              style={{ color: 'var(--ink-secondary)' }}
            >
              <Eye className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Quick CV Preview</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {kpis.map((kpi, index) => (
            <div
              key={kpi.label}
              data-reveal
              style={{ '--reveal-delay': `${index * 60}ms` } as React.CSSProperties}
              className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between"
            >
              <p
                className="font-mono-tech text-2xl sm:text-3xl font-semibold tracking-tight mb-2"
                style={{ color: 'var(--accent)' }}
              >
                {kpi.value}
              </p>
              <div>
                <p className="text-sm font-semibold mb-1" style={{ color: 'var(--ink)' }}>
                  {kpi.label}
                </p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {kpi.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
