# Mosaad Magdy — Portfolio

Production personal portfolio for **Mosaad Magdy** — Project Lead in Data Operations and Full-Stack Systems Builder.

- Live URL: [https://mosad09.github.io/Mosaad-Magdy/](https://mosad09.github.io/Mosaad-Magdy/)
- Stack: Vite, React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Playwright, Sharp

## Key Capabilities

- **Five production case studies** filtered by category (`SaaS & E-Commerce` and `Enterprise Ops & QA`) with keyboard-accessible screenshot lightboxes and auto-detected MP4 walkthrough support.
- **Anonymized interactive sandboxes** for both private enterprise tools (`METI QC Production Dashboard` with shift filters, RBAC scopes, and working audit rollback; `METI LiDAR Quality Dashboard` with date-range filtering and campaign averages).
- **Automated screenshot pipeline** (`scripts/capture-screenshots.mjs`) capturing desktop and mobile WebP previews of the three public production websites and both local anonymized demos.
- **Automated 2-page ATS PDF CV** (`scripts/generate-ats-cv.mjs`) generated directly from `src/data/portfolio.json` into `public/Mosaad_Magdy_CV.pdf` and wired to every download action.
- **Warm Alabaster / Deep Emerald / Burnished Gold** design system with persistent light/dark mode, `Playfair Display` + `Inter` + `IBM Plex Mono`, reading progress bar, reduced-motion support, and WCAG-oriented modal focus management.

## Commands

```bash
npm install                   # Install dependencies
npm run dev                   # Start local dev server
npm run generate:cv           # Regenerate and page-check public/Mosaad_Magdy_CV.pdf
npm run capture:screenshots   # Capture live websites + local METI demo WebP screenshots
npm run typecheck             # Run tsc --noEmit
npm run lint                  # Run ESLint
npm run build                 # Generate CV (when Chromium is present), typecheck, and build dist/
npm run preview               # Preview the production dist/ bundle
```

## Subpath Deployment (GitHub Pages)

- `vite.config.ts` sets `base: '/Mosaad-Magdy/'`.
- Every file under `public/` is resolved through `import.meta.env.BASE_URL` via `src/lib/assets.ts`.
- Pushing to `main` triggers `.github/workflows/deploy.yml`, which runs `npm ci`, `npm run build`, and deploys `./dist` to GitHub Pages.

## Adding Walkthrough Videos

See [MEDIA_GUIDE.md](./MEDIA_GUIDE.md) for dropping optional 15–30 second `demo.mp4` recordings into `public/media/<slug>/demo.mp4`.
