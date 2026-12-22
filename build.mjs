import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { writePublicPages } from './case-studies.mjs';
import { renderFootprint } from './footprint.mjs';
const dir = path.dirname(new URL(import.meta.url).pathname);
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(dir, 'projects.js'), 'utf8'), ctx);
const escape = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const icons = {
  camera:
    '<rect x="6" y="11" width="31" height="21" rx="3"/><path d="M13 11l3-6h12l3 6"/><circle cx="22" cy="21" r="7"/>',
  drill: '<path d="M8 9h23v13H16l-2 13H7l3-17H5V11h3z"/><path d="M31 12h11m-11 7h9M11 9V5h13v4"/>',
  speaker:
    '<rect x="11" y="3" width="24" height="34" rx="3"/><circle cx="23" cy="12" r="4"/><circle cx="23" cy="26" r="6"/>',
};
const icon = (name) =>
  `<svg viewBox="0 0 48 40" fill="none" stroke="currentColor" stroke-width="1.5">${icons[name]}</svg>`;
const artwork = {
  manoo: `<div class="mock-window"><div class="mock-window-top"><b>manoo.</b><span>Rental marketplace</span></div><div class="mock-window-body"><strong>Browse rentals</strong><small>Available nearby</small><div class="rental-items"><div><div class="rental-icon">${icon('camera')}</div><span>Camera listing</span><small>Camera</small></div><div><div class="rental-icon">${icon('drill')}</div><span>Drill listing</span><small>Power drill</small></div><div><div class="rental-icon">${icon('speaker')}</div><span>Speaker listing</span><small>Speaker</small></div></div></div></div>`,
  flask: `<div class="flow-preview"><div class="mini-top">GET /api/documents</div><div class="flow-client">JWT / AUTH</div><div class="flow-stem"></div><div class="flow-branches"><span>users.py</span><span>docs.py</span><span>search.py</span></div><div class="flow-base">DOCKER CONTAINERS / CONNECTED SERVICES</div></div>`,
  venmo: `<span class="phone-caption">INTERFACE / STATE / INTERACTION</span><div class="phone-preview"><div class="phone-notch"></div><small>Sample balance</small><strong>$125.00</strong><div class="phone-buttons"><span>Pay ↗</span><span>Request ↓</span></div><small>Sample activity</small><div class="phone-row"><i>A</i><span>Alex</span><span>− $12</span></div><div class="phone-row"><i>J</i><span>Jamie</span><span>+ $24</span></div><div class="phone-row"><i>S</i><span>Sam</span><span>− $8</span></div></div>`,
  ai: `<div class="creative-preview"><div class="creative-orbit"></div><div class="creative-number">40K<span>+</span></div><div class="creative-caption">INSTAGRAM FOLLOWERS</div><div class="creative-steps"><span>IDEA</span><i>→</i><span>GENERATE</span><i>→</i><span>PUBLISH</span></div></div>`,
};
const previewLabels = {
  flask: 'SYSTEM DIAGRAM',
  manoo: 'UI PROTOTYPE',
  fieldcast: 'PROJECT OVERVIEW',
  arm64: 'SYSTEM DIAGRAM',
  portfolio: 'PROJECT OVERVIEW',
  venmo: 'UI PROTOTYPE',
  learning: 'PROJECT OVERVIEW',
  ai: 'WORKFLOW SUMMARY',
};
const cards = ctx.window.PORTFOLIO_PROJECTS.map(
  (p) =>
    `<article${p.id === 'flask' ? ' id="flask-case"' : ''} class="project-card" data-project="${p.id}" data-accent="${p.accent}" aria-labelledby="title-${p.id}">
      <div class="project-card-heading">
        <div class="project-kicker"><span>${escape(p.context)}</span><span>${p.category}</span></div>
        <div class="project-title-row"><h3 id="title-${p.id}">${escape(p.title)}</h3></div>
      </div>
      <div class="project-preview">
      <div aria-hidden="true" class="preview-index">[ ${p.index} ]</div>
      <button class="bookmark js-only" data-save="${p.id}" aria-pressed="false" aria-label="Save ${escape(p.title)}">◇</button>
      <div class="art-container" aria-hidden="true">${artwork[p.id] ?? `<div class="evidence-art"><span class="mono">${escape(p.previewLabel)}</span><ol>${p.artLines.map((line) => `<li>${escape(line)}</li>`).join('')}</ol></div>`}</div>
      <div class="preview-note"><span>${previewLabels[p.id]}</span><span>${p.id === 'venmo' ? 'SIMULATED PAYMENTS' : p.category.toUpperCase()}</span></div></div>
      <div class="project-info">
      <p>${escape(p.summary)}</p>
      <div class="tags">${p.tags.map((t) => `<span class="tag">${escape(t)}</span>`).join('')}</div>
      <div class="project-actions">${p.casePath ? `<a class="project-action project-action-primary" href="${escape(p.casePath)}">Case study <span aria-hidden="true">↗</span><span class="sr-only"> for ${escape(p.title)}</span></a>` : ''}${p.demoHref ? `<a class="project-action${p.casePath ? '' : ' project-action-primary'}" href="${escape(p.demoHref)}">Try demo <span aria-hidden="true">↓</span><span class="sr-only"> for ${escape(p.title)}</span></a>` : ''}<button class="project-action js-only${p.casePath || p.demoHref ? '' : ' project-action-primary'}" data-case="${p.id}" type="button">Quick view<span class="sr-only"> of ${escape(p.title)}</span></button>${p.repo ? `<a class="project-action" href="${escape(p.repo)}" target="_blank" rel="noopener noreferrer">Source <span aria-hidden="true">↗</span><span class="sr-only"> for ${escape(p.title)} (new tab)</span></a>` : ''}</div>
      <details class="project-details"><summary>My contribution</summary><ul>${p.bullets.map((t) => `<li>${escape(t)}</li>`).join('')}</ul></details>
    </div>
  </article>`,
).join('\n');
const brandMark = fs.readFileSync(path.join(dir, 'brand-mark.svg'), 'utf8').trim();
let html = fs
  .readFileSync(path.join(dir, 'index.template.html'), 'utf8')
  .replaceAll('{{BRAND_MARK}}', brandMark)
  .replaceAll('{{PROJECT_COUNT_PADDED}}', String(ctx.window.PORTFOLIO_PROJECTS.length).padStart(2, '0'))
  .replaceAll('{{PROJECT_COUNT}}', String(ctx.window.PORTFOLIO_PROJECTS.length))
  .replace('{{CARDS}}', cards)
  .replace('{{LAB}}', fs.readFileSync(path.join(dir, 'lab.html'), 'utf8'))
  .replace('{{NOTEBOOK}}', fs.readFileSync(path.join(dir, 'notebook.html'), 'utf8'))
  .replace('{{ARM_DEMO}}', fs.readFileSync(path.join(dir, 'arm-demo.html'), 'utf8'))
  .replace('{{FIELDCAST_DEMO}}', fs.readFileSync(path.join(dir, 'fieldcast-demo.html'), 'utf8'))
  .replace('{{PROJECT_API}}', fs.readFileSync(path.join(dir, 'project-api.html'), 'utf8'))
  .replace('{{ARM_TRACE}}', fs.readFileSync(path.join(dir, 'arm-trace.html'), 'utf8'))
  .replace('{{CPP_DEMO}}', fs.readFileSync(path.join(dir, 'cpp-demo.html'), 'utf8'))
  .replace('{{ALGO_DEMO}}', fs.readFileSync(path.join(dir, 'algo-demo.html'), 'utf8'))
  .replace('{{SQL_DEMO}}', fs.readFileSync(path.join(dir, 'sql-demo.html'), 'utf8'));
html = html.replace('{{PAGESPEED}}', fs.readFileSync(path.join(dir, 'pagespeed.html'), 'utf8'));
html = renderFootprint(html, dir);
fs.writeFileSync(path.join(dir, 'index.html'), html);
writePublicPages(dir, ctx.window.PORTFOLIO_PROJECTS, artwork, brandMark);
console.log(`Assembled ${ctx.window.PORTFOLIO_PROJECTS.length} project cards and interactive modules.`);
// Produce a portable page as well. The résumé is embedded so downloads work offline.
let portable = html.replace(
  /<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/g,
  (_, file) => '<style>\n' + fs.readFileSync(path.join(dir, file), 'utf8') + '\n</style>',
);
portable = portable.replace(
  /<script\s+src="([^"]+)"\s*>\s*<\/script\s*>/g,
  (_, file) =>
    '<script>\n' +
    fs.readFileSync(path.join(dir, file), 'utf8').replace(/<\/script/gi, '<\\/script') +
    '\n</script>',
);
const iconTypes = {
  'favicon.ico': 'image/x-icon',
  'favicon-mf-v3.png': 'image/png',
  'favicon-mf-v3.svg': 'image/svg+xml',
  'apple-touch-icon.png': 'image/png',
  'favicon-mask.svg': 'image/svg+xml',
};
for (const [file, type] of Object.entries(iconTypes)) {
  portable = portable.replace(
    'href="' + file + '"',
    'href="data:' + type + ';base64,' + fs.readFileSync(path.join(dir, file)).toString('base64') + '"',
  );
}
portable = portable.replace(
  'src="headshot.webp"',
  'src="data:image/webp;base64,' + fs.readFileSync(path.join(dir, 'headshot.webp')).toString('base64') + '"',
);
const resume = fs.readFileSync(path.join(dir, 'Maximilian-Fona-Resume.pdf')).toString('base64');
portable = portable.replaceAll(
  'href="Maximilian-Fona-Resume.pdf"',
  'href="data:application/pdf;base64,' + resume + '"',
);
portable = portable.replace(
  /href="(case-studies\/[^"]+|api\/projects\.json)"/g,
  (_match, file) => 'href="https://maxfona.me/' + file + '"',
);
fs.writeFileSync(path.join(dir, 'Maximilian-Fona-Portfolio.html'), portable);
console.log('Built standalone page with embedded résumé.');
