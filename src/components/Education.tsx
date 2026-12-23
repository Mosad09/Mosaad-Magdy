import { GraduationCap, Languages, MapPin, Shield } from 'lucide-react';
import { portfolioData } from '../data/portfolio';

export function Education() {
  const { education, profile } = portfolioData;

  return (
    <section id="education" className="py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12" data-reveal>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] leading-[1.15] mb-3">
            Education and background.
          </h2>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Undergraduate study spanning English communication and three years of computer and information sciences foundations.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5 mb-6">
          {education.map((item, index) => (
            <article
              key={item.degree}
              data-reveal
              style={{ '--reveal-delay': `${index * 70}ms` } as React.CSSProperties}
              className="surface-card surface-card-static rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-medium"
                    style={{ color: 'var(--accent)' }}
                  >
                    <GraduationCap className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{item.institution} · {item.location}</span>
                  </span>
                  <time className="font-mono-tech text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {item.period}
                  </time>
                </div>

                <h3 className="text-base sm:text-lg font-semibold leading-snug mb-2">
                  {item.degree}
                </h3>

                <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {item.detail}
                </p>
              </div>

              <div className="pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                <span
                  className="inline-block px-2.5 py-1 rounded-md text-xs font-mono-tech"
                  style={{
                    backgroundColor: index === 0 ? 'var(--accent-soft)' : 'var(--gold-soft)',
                    color: index === 0 ? 'var(--accent)' : 'var(--gold)',
                  }}
                >
                  {item.status}
                </span>
              </div>
            </article>
          ))}
        </div>

        <div
          data-reveal
          className="surface-card surface-card-static rounded-2xl p-5 sm:p-6 grid sm:grid-cols-3 gap-5"
        >
          <div className="flex items-start gap-3">
            <Languages className="size-5 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="text-xs font-mono-tech mb-1" style={{ color: 'var(--ink-muted)' }}>Languages</p>
              <p className="text-sm font-medium">{profile.languages}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Shield className="size-5 shrink-0 mt-0.5" style={{ color: 'var(--gold)' }} strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="text-xs font-mono-tech mb-1" style={{ color: 'var(--ink-muted)' }}>Military Status</p>
              <p className="text-sm font-medium">{profile.militaryStatus}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="size-5 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="text-xs font-mono-tech mb-1" style={{ color: 'var(--ink-muted)' }}>Location</p>
              <p className="text-sm font-medium">{profile.location}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
