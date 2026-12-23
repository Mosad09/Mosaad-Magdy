import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { resolveChromiumExecutable } from './browser-utils.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataPath = path.join(rootDir, 'src', 'data', 'portfolio.json');
const outputPath = path.join(rootDir, 'public', 'Mosaad_Magdy_CV.pdf');
const force = process.argv.includes('--force');

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripProtocol(url) {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

function buildCvHtml(data) {
  const { profile, experience, projects, education, skillPillars } = data;

  const rolesHtml = experience.roles
    .map(
      (role) => `
      <div class="entry">
        <div class="entry-head">
          <strong class="entry-title">${escapeHtml(role.title)}</strong>
          <span class="entry-sep"> | </span>
          <span class="entry-date">${escapeHtml(role.period)}</span>
        </div>
        <ul class="bullets">
          ${role.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
      </div>`
    )
    .join('');

  const projectsHtml = projects
    .map((project) => {
      const links = [];
      if (project.liveUrl) {
        links.push(
          `Live: <a class="nowrap-url" href="${escapeHtml(project.liveUrl)}">${escapeHtml(stripProtocol(project.liveUrl))}</a>`
        );
      }
      if (project.repoUrl) {
        links.push(
          `GitHub: <a class="nowrap-url" href="${escapeHtml(project.repoUrl)}">${escapeHtml(stripProtocol(project.repoUrl))}</a>`
        );
      } else {
        links.push(escapeHtml(project.repoLabel));
      }

      const displayTitle = project.title.includes('—')
        ? `${project.title.replace(' — ', ' (')}) — ${project.subtitle}`
        : `${project.title} — ${project.subtitle}`;

      return `
      <div class="entry project-entry">
        <div class="entry-head">
          <strong class="entry-title">${escapeHtml(displayTitle)}</strong>
          <span class="entry-sep"> | </span>
          <span class="entry-tag">${escapeHtml(project.categoryLabel)}</span>
        </div>
        <p class="meta-line"><strong>Stack:</strong> ${escapeHtml(project.stack.join(', '))} | ${links.join(' | ')}</p>
        <p class="body-line">${escapeHtml(project.cvBullet)}</p>
      </div>`;
    })
    .join('');

  const educationHtml = education
    .map(
      (edu) => `
      <div class="entry compact">
        <div class="entry-head">
          <strong class="entry-title">${escapeHtml(edu.degree)}</strong>
          <span class="entry-sep"> | </span>
          <span class="entry-date">${escapeHtml(edu.period)}</span>
        </div>
        <p class="meta-line">${escapeHtml(edu.institution)}, ${escapeHtml(edu.location)} | ${escapeHtml(edu.status)}</p>
        <p class="body-line">${escapeHtml(edu.detail)}</p>
      </div>`
    )
    .join('');

  const skillsHtml = skillPillars
    .map(
      (pillar) => `
      <p class="skill-line"><strong>${escapeHtml(pillar.title)}:</strong> ${escapeHtml(pillar.skills.join(', '))}</p>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(profile.name)} — CV</title>
  <style>
    @page {
      size: A4;
      margin: 11mm 14mm;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 9pt;
      line-height: 1.38;
      color: #15202B;
      background: #FFFFFF;
      hyphens: none;
      -webkit-hyphens: none;
    }

    a {
      color: #235347;
      text-decoration: none;
    }

    .nowrap-url {
      white-space: nowrap;
    }

    .header {
      padding-bottom: 8px;
      margin-bottom: 10px;
      border-bottom: 1.8px solid #235347;
    }

    .name {
      font-size: 19pt;
      font-weight: 700;
      letter-spacing: -0.2px;
      color: #15202B;
      margin-bottom: 2px;
    }

    .headline {
      font-size: 10pt;
      font-weight: 700;
      color: #235347;
      margin-bottom: 4px;
    }

    .contact {
      font-size: 8.4pt;
      color: #374151;
      line-height: 1.44;
    }

    section {
      margin-bottom: 10.5px;
    }

    h2 {
      font-size: 9.6pt;
      font-weight: 700;
      letter-spacing: 0.55px;
      text-transform: uppercase;
      color: #235347;
      border-bottom: 1px solid #CBD5E1;
      padding-bottom: 2.5px;
      margin-bottom: 6px;
      break-after: avoid;
    }

    .company-line {
      font-size: 9.1pt;
      color: #15202B;
      margin-bottom: 6.5px;
    }

    .company-line span {
      color: #4B5563;
      font-size: 8.5pt;
    }

    .entry {
      margin-bottom: 7.5px;
      break-inside: avoid;
    }

    .entry.compact {
      margin-bottom: 7px;
    }

    .entry.project-entry {
      margin-bottom: 8.5px;
    }

    .entry-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
      margin-bottom: 1.5px;
    }

    .entry-sep {
      display: none;
    }

    .entry-title {
      font-size: 9.15pt;
      color: #111827;
    }

    .entry-date,
    .entry-tag {
      font-size: 8.15pt;
      font-weight: 700;
      color: #4B5563;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .meta-line {
      font-size: 8.15pt;
      color: #374151;
      margin-bottom: 2px;
      line-height: 1.38;
    }

    .body-line {
      font-size: 8.75pt;
      color: #1F2937;
      line-height: 1.42;
    }

    .bullets {
      margin: 2px 0 0 14px;
      padding: 0;
    }

    .bullets li {
      margin-bottom: 2px;
      font-size: 8.65pt;
      color: #1F2937;
      line-height: 1.36;
    }

    .skill-line {
      font-size: 8.55pt;
      line-height: 1.42;
      color: #1F2937;
      margin-bottom: 4.5px;
      break-inside: avoid;
    }

    .skill-line strong {
      color: #111827;
    }

    .page-break {
      page-break-before: always;
      break-before: page;
    }

    .summary-text {
      font-size: 8.95pt;
      line-height: 1.42;
      color: #1F2937;
    }

    .info-line {
      font-size: 8.85pt;
      line-height: 1.5;
      color: #1F2937;
      margin-bottom: 3px;
    }
  </style>
</head>
<body>
  <header class="header">
    <h1 class="name">${escapeHtml(profile.name)}</h1>
    <p class="headline">${escapeHtml(profile.title)}</p>
    <p class="contact">
      ${escapeHtml(profile.location)} | ${escapeHtml(profile.phone)} | <a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a><br />
      Portfolio: <a href="${escapeHtml(profile.portfolioUrl)}">${escapeHtml(stripProtocol(profile.portfolioUrl))}</a> |
      LinkedIn: <a href="${escapeHtml(profile.linkedin)}">${escapeHtml(stripProtocol(profile.linkedin))}</a> |
      GitHub: <a href="${escapeHtml(profile.github)}">${escapeHtml(stripProtocol(profile.github))}</a>
    </p>
  </header>

  <section>
    <h2>Professional Summary</h2>
    <p class="summary-text">${escapeHtml(profile.summary)}</p>
  </section>

  <section>
    <h2>Work Experience</h2>
    <p class="company-line">
      <strong>${escapeHtml(experience.company)}</strong>
      <span> — ${escapeHtml(experience.location)} | ${escapeHtml(experience.mode)}</span>
    </p>
    ${rolesHtml}
  </section>

  <section>
    <h2>Education</h2>
    ${educationHtml}
  </section>

  <section class="page-break">
    <h2>Key Production Projects</h2>
    ${projectsHtml}
  </section>

  <section>
    <h2>Skills</h2>
    ${skillsHtml}
  </section>

  <section>
    <h2>Additional Information</h2>
    <p class="info-line"><strong>Languages:</strong> ${escapeHtml(profile.languages)}</p>
    <p class="info-line"><strong>Military Status:</strong> ${escapeHtml(profile.militaryStatus)}</p>
    <p class="info-line"><strong>Live Portfolio &amp; Interactive Enterprise Demos:</strong> <a href="${escapeHtml(profile.portfolioUrl)}">${escapeHtml(profile.portfolioUrl)}</a></p>
  </section>
</body>
</html>`;
}

function countPdfPages(pdfBuffer) {
  const text = pdfBuffer.toString('latin1');
  const matches = text.match(/\/Type\s*\/Page\b/g);
  return matches ? matches.length : 0;
}

async function main() {
  const executablePath = resolveChromiumExecutable();

  if (!executablePath) {
    if (fs.existsSync(outputPath) && !force) {
      console.log(
        `[generate:cv] No headless Chromium binary found; keeping existing verified PDF at ${path.relative(rootDir, outputPath)}.`
      );
      return;
    }
    throw new Error(
      'No Chromium/Chrome executable found for Playwright PDF generation. Set PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH or install Chromium.'
    );
  }

  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const html = buildCvHtml(data);

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.emulateMedia({ media: 'print' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });

    fs.writeFileSync(outputPath, pdfBuffer);
    const pageCount = countPdfPages(pdfBuffer);
    const sizeKb = (pdfBuffer.length / 1024).toFixed(1);
    console.log(
      `[generate:cv] Wrote ${path.relative(rootDir, outputPath)} (${sizeKb} KB, ${pageCount} pages).`
    );

    if (pageCount !== 2) {
      throw new Error(
        `Expected strictly 2 A4 pages for ATS CV, but generated ${pageCount} page(s). Adjust typography/spacing.`
      );
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('[generate:cv] Failed:', err.message);
  process.exit(1);
});
