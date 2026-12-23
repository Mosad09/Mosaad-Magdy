import { BarChart3, Code2, Compass } from 'lucide-react';
import { portfolioData } from '../data/portfolio';

const ICON_MAP = {
  compass: Compass,
  'bar-chart': BarChart3,
  code: Code2,
} as const;

export function About() {
  return (
    <section id="about" className="py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5" data-reveal>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] leading-[1.15] mb-5">
              Operations leadership backed by hands-on engineering.
            </h2>
            <p
              className="text-sm sm:text-base leading-relaxed mb-4 max-w-[65ch]"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Having worked through every layer of data operations — from 3D/LiDAR annotation and Quality Control audits to QTD dashboards, Floor and Shift Supervision, and now Project Lead — I see operational bottlenecks up close.
            </p>
            <p
              className="text-sm sm:text-base leading-relaxed max-w-[65ch]"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Instead of managing shifts on fragile spreadsheets, I pair SLA and KPI governance (SPL, throughput, FRT) with production web software, PostgreSQL RLS, and automated Apps Script APIs so supervisors and clients work from reliable data.
            </p>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-3 gap-4">
            {portfolioData.aboutPillars.map((pillar, index) => {
              const Icon = ICON_MAP[pillar.icon];
              const isGold = pillar.tone === 'gold';
              return (
                <div
                  key={pillar.title}
                  data-reveal
                  style={{ '--reveal-delay': `${index * 70}ms` } as React.CSSProperties}
                  className="surface-card rounded-2xl p-5 sm:p-6 flex flex-col"
                >
                  <div
                    className="size-10 rounded-xl flex items-center justify-center mb-4 shrink-0"
                    style={{
                      backgroundColor: isGold ? 'var(--gold-soft)' : 'var(--accent-soft)',
                      color: isGold ? 'var(--gold)' : 'var(--accent)',
                    }}
                  >
                    <Icon className="size-5" strokeWidth={1.65} aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold mb-2">{pillar.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
