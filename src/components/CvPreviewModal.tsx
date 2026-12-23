import { useRef } from 'react';
import { FileDown, FileText, X } from 'lucide-react';
import { portfolioData } from '../data/portfolio';
import { useModalA11y } from '../lib/useModalA11y';

interface CvPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownloadCv: () => void;
}

export function CvPreviewModal({ isOpen, onClose, onDownloadCv }: CvPreviewModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  useModalA11y(isOpen, onClose, containerRef);

  if (!isOpen) return null;

  const { profile, experience, projects, education, skillPillars } = portfolioData;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cv-preview-title"
        className="w-full max-w-2xl max-h-[90dvh] rounded-2xl border overflow-hidden flex flex-col modal-panel"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div
          className="px-5 sm:px-6 py-4 border-b flex items-center justify-between gap-4 shrink-0"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="size-9 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <FileText className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 id="cv-preview-title" className="text-base font-semibold truncate">
                ATS-Optimized CV Summary
              </h3>
              <p className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>
                Single-column, parser-verified 2-page PDF ({profile.cvFileName})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close CV preview"
            className="size-10 rounded-xl btn-secondary flex items-center justify-center shrink-0"
          >
            <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5 overscroll-contain text-sm">
          <div
            className="p-4 rounded-xl border"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <p className="font-serif-display text-xl font-semibold mb-1">{profile.name}</p>
            <p className="text-xs font-medium mb-2" style={{ color: 'var(--accent)' }}>
              {profile.title}
            </p>
            <p className="text-xs font-mono-tech" style={{ color: 'var(--ink-muted)' }}>
              {profile.location} · {profile.phone} · {profile.email}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-mono-tech font-semibold mb-2" style={{ color: 'var(--ink-muted)' }}>
              Professional Summary
            </h4>
            <p className="leading-relaxed text-xs sm:text-sm" style={{ color: 'var(--ink-secondary)' }}>
              {profile.summary}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-mono-tech font-semibold mb-2" style={{ color: 'var(--ink-muted)' }}>
              Sections Included in the 2-Page PDF
            </h4>
            <ul className="space-y-1.5 text-xs sm:text-sm" style={{ color: 'var(--ink-secondary)' }}>
              <li>
                <strong style={{ color: 'var(--ink)' }}>Work Experience:</strong> {experience.roles.length} roles at {experience.company} (May 2023 – Present).
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>Key Production Projects:</strong> All {projects.length} systems with live links for SocialCRM, Calibro Coffee, and Veltrix Store.
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>Education:</strong> {education[0].degree} ({education[0].status}) and {education[1].degree} ({education[1].status}).
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>Skills:</strong> {skillPillars.length} pillars covering full-stack frontend, backend/cloud, app security, and data ops leadership.
              </li>
              <li>
                <strong style={{ color: 'var(--ink)' }}>Additional Info:</strong> {profile.languages} · Military Status: {profile.militaryStatus}.
              </li>
            </ul>
          </div>
        </div>

        <div
          className="px-5 sm:px-6 py-4 border-t flex flex-wrap items-center justify-end gap-2.5 shrink-0"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl btn-secondary text-sm font-medium"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onDownloadCv}
            className="h-10 px-5 rounded-xl btn-primary text-sm font-medium inline-flex items-center gap-2"
          >
            <FileDown className="size-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Download ATS CV (PDF)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
