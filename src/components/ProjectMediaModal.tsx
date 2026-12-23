import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Github,
  Images,
  Lock,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { DemoKey, Project } from '../data/portfolio';
import { hasDemoVideo, mediaUrl } from '../lib/assets';
import { useModalA11y } from '../lib/useModalA11y';

interface ProjectMediaModalProps {
  project: Project | null;
  initialTab?: 'screenshots' | 'video';
  onClose: () => void;
  onOpenDemo: (demoKey: DemoKey) => void;
}

export function ProjectMediaModal({
  project,
  initialTab = 'screenshots',
  onClose,
  onOpenDemo,
}: ProjectMediaModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'screenshots' | 'video'>(initialTab);
  const [slideIndex, setSlideIndex] = useState(0);

  useModalA11y(Boolean(project), onClose, containerRef);

  useEffect(() => {
    setActiveTab(initialTab);
    setSlideIndex(0);
  }, [project, initialTab]);

  useEffect(() => {
    if (!project || activeTab !== 'screenshots') return;

    const handleArrows = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSlideIndex((prev) => (prev === 0 ? project.screenshots.length - 1 : prev - 1));
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setSlideIndex((prev) => (prev + 1) % project.screenshots.length);
      }
    };

    document.addEventListener('keydown', handleArrows);
    return () => document.removeEventListener('keydown', handleArrows);
  }, [project, activeTab]);

  if (!project) return null;

  const currentShot = project.screenshots[slideIndex] ?? project.screenshots[0];
  const videoExists = hasDemoVideo(project.slug);
  const isEnterprise = project.category === 'enterprise';

  const prevSlide = () => {
    setSlideIndex((prev) => (prev === 0 ? project.screenshots.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setSlideIndex((prev) => (prev + 1) % project.screenshots.length);
  };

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
        aria-labelledby="project-modal-title"
        className="w-full max-w-5xl max-h-[92dvh] rounded-2xl border overflow-hidden flex flex-col modal-panel"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {/* Header */}
        <div
          className="px-4 sm:px-6 py-4 border-b flex items-start justify-between gap-4 shrink-0"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono-tech font-medium"
                style={{
                  backgroundColor: isEnterprise ? 'var(--gold-soft)' : 'var(--accent-soft)',
                  color: isEnterprise ? 'var(--gold)' : 'var(--accent)',
                }}
              >
                {isEnterprise ? <ShieldCheck className="size-3" strokeWidth={1.75} aria-hidden="true" /> : null}
                <span>{project.badge}</span>
              </span>
              {!project.repoUrl && (
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-mono-tech"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <Lock className="size-3" strokeWidth={1.75} aria-hidden="true" />
                  <span>{project.repoLabel}</span>
                </span>
              )}
            </div>
            <h3
              id="project-modal-title"
              className="font-serif-display text-xl sm:text-2xl font-semibold tracking-tight leading-tight truncate"
            >
              {project.title}
            </h3>
            <p className="text-xs sm:text-sm truncate" style={{ color: 'var(--ink-muted)' }}>
              {project.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study dialog"
            className="size-10 rounded-xl btn-secondary flex items-center justify-center shrink-0"
          >
            <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 overscroll-contain">
          {/* Media tabs bar */}
          <div
            className="px-4 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center gap-2" role="tablist" aria-label="Project media view">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'screenshots'}
                aria-pressed={activeTab === 'screenshots'}
                onClick={() => setActiveTab('screenshots')}
                className="filter-tab h-9 px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Images className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Screenshots ({project.screenshots.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'video'}
                aria-pressed={activeTab === 'video'}
                onClick={() => setActiveTab('video')}
                className="filter-tab h-9 px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Film className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Video Demo{videoExists ? '' : ' (Optional)'}</span>
              </button>
            </div>

            {activeTab === 'screenshots' && (
              <p className="hidden sm:block text-[11px] font-mono-tech" style={{ color: 'var(--ink-muted)' }}>
                Use ← / → keys · Esc to close
              </p>
            )}
          </div>

          {/* Media viewer */}
          <div
            className="px-4 sm:px-6 py-5 border-b"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
          >
            {activeTab === 'screenshots' && currentShot ? (
              <div>
                <div
                  className="relative rounded-xl overflow-hidden border flex items-center justify-center min-h-[240px] sm:min-h-[380px] max-h-[56dvh]"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <img
                    src={mediaUrl(project.slug, currentShot.file)}
                    alt={`${project.title} — ${currentShot.label}`}
                    className={`w-full max-h-[56dvh] ${
                      currentShot.aspect === 'mobile'
                        ? 'object-contain py-3 max-w-[300px] sm:max-w-[320px]'
                        : 'object-contain'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous screenshot"
                    className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 size-10 rounded-full btn-secondary flex items-center justify-center shadow-sm"
                  >
                    <ChevronLeft className="size-5" strokeWidth={1.75} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next screenshot"
                    className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 size-10 rounded-full btn-secondary flex items-center justify-center shadow-sm"
                  >
                    <ChevronRight className="size-5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-secondary)' }}>
                    <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                      {currentShot.label}:
                    </span>{' '}
                    {currentShot.caption}
                  </p>
                  <span className="font-mono-tech text-xs shrink-0" style={{ color: 'var(--ink-muted)' }}>
                    {slideIndex + 1} / {project.screenshots.length}
                  </span>
                </div>

                {/* Thumbnail strip */}
                <div className="mt-4 flex gap-2.5 overflow-x-auto pb-1">
                  {project.screenshots.map((shot, idx) => {
                    const active = idx === slideIndex;
                    return (
                      <button
                        key={shot.file}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        aria-label={`View screenshot ${idx + 1}: ${shot.label}`}
                        aria-current={active ? 'true' : undefined}
                        className="shrink-0 rounded-lg overflow-hidden border-2 transition-colors focus-visible:outline-offset-2"
                        style={{
                          borderColor: active ? 'var(--accent)' : 'var(--border)',
                          backgroundColor: 'var(--bg)',
                        }}
                      >
                        <div className="w-24 sm:w-28 h-16 overflow-hidden">
                          <img
                            src={mediaUrl(project.slug, shot.file)}
                            alt=""
                            className={`w-full h-full ${shot.aspect === 'mobile' ? 'object-contain py-1' : 'object-cover object-top'}`}
                          />
                        </div>
                        <span
                          className="block px-2 py-1 text-[10px] font-mono-tech text-left truncate"
                          style={{
                            color: active ? 'var(--accent)' : 'var(--ink-muted)',
                            backgroundColor: 'var(--bg-elevated)',
                          }}
                        >
                          {shot.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : videoExists ? (
              <div className="rounded-xl overflow-hidden border bg-black" style={{ borderColor: 'var(--border)' }}>
                <video
                  controls
                  playsInline
                  preload="metadata"
                  poster={mediaUrl(project.slug, 'cover.webp')}
                  className="w-full max-h-[56dvh]"
                >
                  <source src={mediaUrl(project.slug, 'demo.mp4')} type="video/mp4" />
                  Your browser does not support embedded MP4 playback.
                </video>
              </div>
            ) : (
              <div
                className="rounded-xl border border-dashed p-8 sm:p-12 text-center"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                <Film
                  className="size-8 mx-auto mb-3"
                  style={{ color: 'var(--ink-muted)' }}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <h4 className="text-sm font-semibold mb-1">Walkthrough video not uploaded yet</h4>
                <p className="text-xs sm:text-sm max-w-md mx-auto leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  Drop an optional 15–30 second screen recording at{' '}
                  <code className="font-mono-tech text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    public/media/{project.slug}/demo.mp4
                  </code>{' '}
                  and rebuild to activate inline playback automatically.
                </p>
                {project.demoKey && (
                  <button
                    type="button"
                    onClick={() => {
                      const key = project.demoKey!;
                      onClose();
                      onOpenDemo(key);
                    }}
                    className="mt-4 h-10 px-4 rounded-xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center gap-2"
                  >
                    <Play className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    <span>Launch Interactive Sandbox Instead</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Case study details */}
          <div className="p-4 sm:p-6 grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h4 className="text-sm font-semibold mb-2">Overview</h4>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {project.summary}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2.5">Key Capabilities</h4>
                <ul className="space-y-2 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {project.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 size-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: 'var(--accent)' }}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div
                className="rounded-xl p-4 border"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <h4 className="text-xs font-mono-tech font-semibold mb-2" style={{ color: 'var(--ink-muted)' }}>
                  Architecture &amp; Security
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {project.architectureNote}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-mono-tech font-semibold mb-2" style={{ color: 'var(--ink-muted)' }}>
                  Full Tech Stack
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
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
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer action bar */}
        <div
          className="px-4 sm:px-6 py-3.5 border-t flex flex-wrap items-center justify-between gap-3 shrink-0"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            {project.demoKey ? (
              <button
                type="button"
                onClick={() => {
                  const key = project.demoKey!;
                  onClose();
                  onOpenDemo(key);
                }}
                className="h-10 px-4 rounded-xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center gap-2"
              >
                <Play className="size-3.5" strokeWidth={2} aria-hidden="true" />
                <span>Launch Interactive Demo</span>
              </button>
            ) : project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center gap-2"
              >
                <span>Open Live Site</span>
                <ExternalLink className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              </a>
            ) : null}

            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-xl btn-secondary text-xs sm:text-sm font-medium inline-flex items-center gap-2"
              >
                <Github className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>View GitHub Repo</span>
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl btn-secondary text-xs sm:text-sm font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
