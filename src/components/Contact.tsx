import { Copy, FileDown, Github, Linkedin, Mail, Phone } from 'lucide-react';
import { portfolioData } from '../data/portfolio';

interface ContactProps {
  onDownloadCv: () => void;
  onCopy: (value: string, label: string) => void;
}

export function Contact({ onDownloadCv, onCopy }: ContactProps) {
  const { profile } = portfolioData;

  return (
    <>
      <section id="contact" className="pb-16 sm:pb-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-8">
          <div
            data-reveal
            className="surface-card surface-card-static rounded-2xl p-6 sm:p-10 lg:p-12"
            style={{ backgroundColor: 'var(--bg-elevated)' }}
          >
            <div className="grid lg:grid-cols-12 gap-8 items-start lg:items-center">
              <div className="lg:col-span-7">
                <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] leading-[1.15] mb-3">
                  Open to leadership roles in Data Operations, QA Systems, and Full-Stack Delivery.
                </h2>
                <p
                  className="text-sm sm:text-base leading-relaxed max-w-[60ch]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  Download the parser-verified 2-page ATS CV or reach out directly by email, phone, LinkedIn, or GitHub.
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-wrap gap-3 lg:justify-end">
                <button
                  type="button"
                  onClick={onDownloadCv}
                  className="w-full sm:w-auto h-11 px-6 rounded-xl btn-primary text-sm font-medium inline-flex items-center justify-center gap-2"
                >
                  <FileDown className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Download ATS CV (PDF)</span>
                </button>
                <a
                  href={`mailto:${profile.email}`}
                  className="w-full sm:w-auto h-11 px-5 rounded-xl btn-secondary text-sm font-medium inline-flex items-center justify-center gap-2"
                >
                  <Mail className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Send Email</span>
                </a>
              </div>
            </div>

            <div
              className="mt-8 pt-6 border-t grid sm:grid-cols-2 lg:grid-cols-4 gap-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <button
                type="button"
                onClick={() => onCopy(profile.email, 'Email address')}
                className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl border text-left transition-colors duration-150 hover:border-[var(--accent)]"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-[11px] font-mono-tech mb-0.5" style={{ color: 'var(--ink-muted)' }}>
                    <Mail className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    Email
                  </span>
                  <span className="block text-xs sm:text-sm font-medium truncate">{profile.email}</span>
                </span>
                <Copy className="size-4 shrink-0" style={{ color: 'var(--ink-muted)' }} strokeWidth={1.75} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onCopy(profile.phone, 'Phone number')}
                className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl border text-left transition-colors duration-150 hover:border-[var(--accent)]"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-[11px] font-mono-tech mb-0.5" style={{ color: 'var(--ink-muted)' }}>
                    <Phone className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    Phone
                  </span>
                  <span className="block text-xs sm:text-sm font-mono-tech font-medium truncate">{profile.phone}</span>
                </span>
                <Copy className="size-4 shrink-0" style={{ color: 'var(--ink-muted)' }} strokeWidth={1.75} aria-hidden="true" />
              </button>

              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl border transition-colors duration-150 hover:border-[var(--accent)]"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-[11px] font-mono-tech mb-0.5" style={{ color: 'var(--ink-muted)' }}>
                    <Linkedin className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    LinkedIn
                  </span>
                  <span className="block text-xs sm:text-sm font-medium truncate">in/mosaad-magdy</span>
                </span>
              </a>

              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl border transition-colors duration-150 hover:border-[var(--accent)]"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-[11px] font-mono-tech mb-0.5" style={{ color: 'var(--ink-muted)' }}>
                    <Github className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    GitHub
                  </span>
                  <span className="block text-xs sm:text-sm font-medium truncate">github.com/Mosad09</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t py-8" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs" style={{ color: 'var(--ink-muted)' }}>
          <p>
            © {new Date().getFullYear()} {profile.name} ·{' '}
            <a href={profile.portfolioUrl} className="hover:underline" style={{ color: 'var(--ink-secondary)' }}>
              mosad09.github.io/Mosaad-Magdy
            </a>
          </p>
          <div className="flex items-center gap-5">
            <a href="#projects" className="hover:underline">Projects</a>
            <a href="#experience" className="hover:underline">Experience</a>
            <button
              type="button"
              onClick={onDownloadCv}
              className="font-medium hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              Download ATS CV (PDF)
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
