import { useCallback, useEffect, useRef, useState } from 'react';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { CvPreviewModal } from './components/CvPreviewModal';
import { Education } from './components/Education';
import { Experience } from './components/Experience';
import { Hero } from './components/Hero';
import { InteractiveDemoModal } from './components/InteractiveDemoModal';
import { Navbar } from './components/Navbar';
import { ProjectMediaModal } from './components/ProjectMediaModal';
import { Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { Toast } from './components/Toast';
import { portfolioData, type DemoKey, type Project } from './data/portfolio';
import { cvUrl } from './lib/assets';
import { useScrollReveal } from './lib/useScrollReveal';

const THEME_STORAGE_KEY = 'mm_portfolio_theme';

function getInitialQueryDemo(): {
  demo: DemoKey | null;
  instant: boolean;
  qcTab: 'overview' | 'roles' | 'audit';
  lidarRange: 'yesterday' | 'last7' | 'last14' | 'last30' | 'allTime';
} {
  const params = new URLSearchParams(window.location.search);
  const demoParam = params.get('demo');
  const tabParam = params.get('tab');
  const rangeParam = params.get('range');

  return {
    demo: demoParam === 'qc' || demoParam === 'lidar' ? demoParam : null,
    instant: params.get('instant') === '1',
    qcTab: tabParam === 'roles' || tabParam === 'audit' ? tabParam : 'overview',
    lidarRange:
      rangeParam === 'yesterday' ||
      rangeParam === 'last7' ||
      rangeParam === 'last14' ||
      rangeParam === 'last30' ||
      rangeParam === 'allTime'
        ? rangeParam
        : 'allTime',
  };
}

export function App() {
  const progressBarRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [cvPreviewOpen, setCvPreviewOpen] = useState(false);
  const [mediaState, setMediaState] = useState<{
    project: Project | null;
    initialTab: 'screenshots' | 'video';
  }>({ project: null, initialTab: 'screenshots' });

  const initialDemo = getInitialQueryDemo();
  const [activeDemo, setActiveDemo] = useState<DemoKey | null>(initialDemo.demo);

  useScrollReveal();

  // Single passive scroll listener driving the top progress bar without re-renders
  useEffect(() => {
    const updateProgress = () => {
      const el = progressBarRef.current;
      if (!el) return;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      el.style.transform = `scaleX(${ratio})`;
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleToggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      document.documentElement.style.colorScheme = next ? 'dark' : 'light';
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }
      return next;
    });
  }, []);

  const handleDownloadCv = useCallback(() => {
    const link = document.createElement('a');
    link.href = cvUrl();
    link.download = portfolioData.profile.cvFileName;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`${portfolioData.profile.cvFileName} download started`);
  }, [showToast]);

  const handleCopy = useCallback(
    async (value: string, label: string) => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          const area = document.createElement('textarea');
          area.value = value;
          area.setAttribute('readonly', 'true');
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
        }
        showToast(`${label} copied`);
      } catch {
        showToast(`Could not copy ${label.toLowerCase()}`);
      }
    },
    [showToast]
  );

  return (
    <div className="min-h-[100svh] flex flex-col">
      <div
        ref={progressBarRef}
        className="reading-progress"
        style={{ transform: 'scaleX(0)' }}
        aria-hidden="true"
      />

      <Navbar
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onDownloadCv={handleDownloadCv}
      />

      <main className="flex-1">
        <Hero
          onDownloadCv={handleDownloadCv}
          onOpenCvPreview={() => setCvPreviewOpen(true)}
        />
        <About />
        <Projects
          onOpenMedia={(project, initialTab = 'screenshots') =>
            setMediaState({ project, initialTab })
          }
          onOpenDemo={(key) => setActiveDemo(key)}
        />
        <Experience />
        <Skills />
        <Education />
        <Contact onDownloadCv={handleDownloadCv} onCopy={handleCopy} />
      </main>

      <ProjectMediaModal
        project={mediaState.project}
        initialTab={mediaState.initialTab}
        onClose={() => setMediaState({ project: null, initialTab: 'screenshots' })}
        onOpenDemo={(key) => setActiveDemo(key)}
      />

      <InteractiveDemoModal
        demoKey={activeDemo}
        instantEnter={initialDemo.instant}
        initialQcTab={initialDemo.qcTab}
        initialLidarRange={initialDemo.lidarRange}
        onClose={() => setActiveDemo(null)}
        onNotify={showToast}
      />

      <CvPreviewModal
        isOpen={cvPreviewOpen}
        onClose={() => setCvPreviewOpen(false)}
        onDownloadCv={handleDownloadCv}
      />

      <Toast message={toastMessage} />
    </div>
  );
}
export default App;
