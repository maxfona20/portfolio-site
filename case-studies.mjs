import fs from 'node:fs';
import path from 'node:path';

const site = 'https://maxfona.me/';
const origin = new URL(site);
const siteLink = (value) => new URL(value, origin).href;
const safe = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const notes = {
  flask: {
    subtitle:
      'Separating authentication, document handling, search, and logging into Dockerized Flask services.',
    decision:
      'I separated the application by responsibility. User management, document operations, full-text search, and logging each had a clear role. Docker networking let the services communicate through REST instead of sharing one code path.',
    walkthrough:
      'The request playground illustrates what an authentication check does before a request reaches a Flask service. Try the same example with and without the demo token to see the difference. It uses simulated responses, not the original course backend.',
    primary: 'Try the request playground',
    flow: ['Client request', 'JWT authentication', 'Flask service', 'Request log'],
  },
  manoo: {
    subtitle:
      'Working on a React rental marketplace that helps neighbors browse, pay for, and pick up items.',
    decision:
      'I used a shared set of React components to keep repeated marketplace screens consistent. Stakeholder feedback informed changes to the branding and interactive UI as the product evolved.',
    walkthrough:
      'My work spanned the rental flow and repeat-use features. I contributed to listing, payment, and pickup screens, built gamification features like streaks and leaderboards, and helped visualize estimated environmental impact. The marketplace was a team project; these are the parts I contributed to.',
    primary: 'Explore the rest of my work',
    flow: ['Browse listings', 'Pay in the app', 'Collect at a local hub'],
  },
  fieldcast: {
    subtitle: 'Turning a city search into a five-day forecast and useful location context.',
    decision:
      'The dashboard uses Open-Meteo to find cities and retrieve forecasts, and the World Bank API for country context. I added state and country labels to distinguish cities with the same name before fetching the forecast.',
    walkthrough:
      'The portfolio preview uses live Open-Meteo data. Search for a city and choose the exact match to see five days of weather. The original project includes country context and its own forecast interface.',
    primary: 'Try the live Fieldcast preview',
    flow: ['Search by city', 'Choose the exact location', 'Read the five-day forecast'],
  },
};

function renderCase(project, detail, art, brandMark) {
  const url = siteLink(project.casePath);
  const name = safe(project.title);
  const description = safe(detail.subtitle);
  const demo = project.demoHref || '#work';
  return `<!doctype html>
<html lang="en" data-theme="dark" data-motion="full">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="color-scheme" content="dark light">
  <title>${name} | Maximilian Fona</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article"><meta property="og:title" content="${name} | Maximilian Fona">
  <meta property="og:description" content="${description}"><meta property="og:url" content="${url}">
  <link rel="icon" type="image/x-icon" sizes="any" href="/favicon.ico">
  <link rel="icon" type="image/png" sizes="64x64" href="/favicon-mf-v3.png">
  <link rel="icon" type="image/svg+xml" sizes="any" href="/favicon-mf-v3.svg">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="mask-icon" color="#365917" href="/favicon-mask.svg">
  <meta property="og:image" content="https://maxfona.me/social-preview.png">
  <meta name="twitter:card" content="summary_large_image">
  <script src="/preferences.js"></script><link rel="stylesheet" href="/styles.css">
</head>
<body class="case-page">
  <a class="skip" href="#main">Skip to content</a>
  <header class="top"><div class="topbar wrap case-top">
    <a href="/" class="brand">${brandMark}<span>MAXIMILIAN FONA<small>CS STUDENT · IT MINOR</small><span class="sr-only"> Home</span></span></a>
    <a class="text-link" href="/#work">← All projects</a>
  </div></header>
  <main class="wrap case-page-wrap" id="main" tabindex="-1">
    <div class="section-marker mono"><span>CASE STUDY / ${safe(project.index)}</span><span>${safe(project.context)}</span></div>
    <div class="case-page-hero">
      <div>
        <p class="eyebrow">${safe(project.role)}</p><h1>${name}</h1><p class="case-deck">${description}</p>
        <div class="tags">${project.tags.map((t) => `<span class="tag">${safe(t)}</span>`).join('')}</div>
        <div class="feature-actions"><a class="btn primary" href="/${safe(demo)}">${safe(detail.primary)} <span aria-hidden="true">↗</span></a>${project.repo ? `<a class="text-link" href="${safe(project.repo)}">View source ↗</a>` : ''}</div>
      </div>
      <div class="case-page-visual" aria-hidden="true">${art}</div>
    </div>
    <p class="case-visual-note mono">${project.id === 'flask' ? 'SYSTEM DIAGRAM' : project.id === 'manoo' ? 'UI PROTOTYPE' : 'PROJECT OVERVIEW'}</p>
    <div class="case-page-grid">
      <section class="case-page-panel" aria-labelledby="contribution"><h2 id="contribution">My contributions</h2><ul>${project.bullets.map((b) => `<li>${safe(b)}</li>`).join('')}</ul></section>
      <section class="case-page-panel" aria-labelledby="decision"><h2 id="decision">Implementation</h2><p>${safe(detail.decision)}</p></section>
    </div>
    <div class="case-page-grid case-bottom-grid">
      <section class="case-page-panel" aria-labelledby="walkthrough"><h2 id="walkthrough">Demo and testing</h2><p>${safe(detail.walkthrough)}</p></section>
      <section class="case-page-panel" aria-labelledby="project-flow"><h2 id="project-flow">How it works</h2><ol class="case-flow">${detail.flow.map((step) => `<li>${safe(step)}</li>`).join('')}</ol></section>
    </div>
    <nav class="case-links" aria-label="More case studies">${Object.keys(notes)
      .filter((id) => id !== project.id)
      .map(
        (id) =>
          `<a href="/case-studies/${id}/">${{ flask: 'Flask microservices', manoo: 'Manoo marketplace', fieldcast: 'Fieldcast Weather Atlas' }[id]} ↗</a>`,
      )
      .join('')}</nav>
  </main>
  <footer class="wrap">${brandMark}<a href="/" class="text-link">Back to portfolio ↑</a><a href="/Maximilian-Fona-Resume.pdf" download class="text-link">Download résumé ↓</a></footer>
</body></html>\n`;
}

export function writePublicPages(dir, projects, artwork, brandMark) {
  for (const project of projects.filter((p) => p.casePath)) {
    const detail = notes[project.id];
    if (!detail || project.casePath !== `case-studies/${project.id}/`)
      throw Error('Invalid case study path: ' + project.id);
    const target = path.join(dir, project.casePath);
    fs.mkdirSync(target, { recursive: true });
    const art =
      artwork[project.id] ??
      `<div class="evidence-art"><span class="mono">PROJECT OVERVIEW</span><ol>${project.artLines.map((line) => `<li>${safe(line)}</li>`).join('')}</ol></div>`;
    fs.writeFileSync(path.join(target, 'index.html'), renderCase(project, detail, art, brandMark));
  }
  const data = {
    schema_version: 1,
    portfolio: site,
    projects: projects.map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      context: p.context,
      summary: p.summary,
      technologies: p.tags,
      ...(p.casePath ? { case_study_url: siteLink(p.casePath) } : {}),
      ...(p.demoHref
        ? {
            demo_url: siteLink(p.demoHref),
            demo_type: p.id === 'fieldcast' ? 'live_weather' : 'browser_simulation',
          }
        : {}),
      ...(p.repo ? { source_url: p.repo } : {}),
    })),
  };
  fs.mkdirSync(path.join(dir, 'api'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'api/projects.json'), JSON.stringify(data, null, 2) + '\n');
}
