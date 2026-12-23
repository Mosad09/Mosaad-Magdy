import { useState } from 'react';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import { portfolioData } from '../data/portfolio';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onDownloadCv: () => void;
}

const NAV_ITEMS = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#experience', label: 'Experience' },
  { href: '#skills', label: 'Skills' },
  { href: '#education', label: 'Education' },
  { href: '#contact', label: 'Contact' },
];

export function Navbar({ isDark, onToggleTheme, onDownloadCv }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 nav-blur">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
        <a
          href="#home"
          className="flex items-center gap-2.5 min-w-0 shrink-0 rounded-lg focus-visible:outline-offset-4"
        >
          <span
            className="size-9 shrink-0 rounded-lg flex items-center justify-center font-serif-display font-semibold text-base tracking-tight"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
          >
            {portfolioData.profile.initials}
          </span>
          <span className="leading-tight min-w-0">
            <span className="block text-sm font-semibold tracking-tight truncate">
              {portfolioData.profile.name}
            </span>
            <span
              className="block text-[11px] truncate"
              style={{ color: 'var(--ink-muted)' }}
            >
              {portfolioData.profile.shortRole}
            </span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className="nav-link py-1">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="size-10 rounded-lg btn-secondary flex items-center justify-center shrink-0"
          >
            {isDark ? <Sun className="size-4" strokeWidth={1.75} aria-hidden="true" /> : <Moon className="size-4" strokeWidth={1.75} aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={onDownloadCv}
            className="btn-primary h-10 px-3 sm:px-3.5 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 sm:gap-2 shrink-0"
          >
            <Download className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>ATS CV</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="md:hidden size-10 rounded-lg btn-secondary flex items-center justify-center shrink-0"
          >
            {menuOpen ? <X className="size-4" strokeWidth={1.75} aria-hidden="true" /> : <Menu className="size-4" strokeWidth={1.75} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile"
          className="md:hidden border-t px-4 py-3"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
        >
          <div className="flex flex-col divide-y" style={{ borderColor: 'var(--border)' }}>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="py-3 text-sm font-medium nav-link"
              >
                {item.label}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onDownloadCv();
            }}
            className="mt-3 w-full h-11 btn-primary rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2"
          >
            <Download className="size-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Download ATS CV (PDF)</span>
          </button>
        </nav>
      )}
    </header>
  );
}
