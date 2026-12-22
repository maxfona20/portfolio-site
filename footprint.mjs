import fs from 'node:fs';
import path from 'node:path';

const formatKiB = (bytes) => (bytes / 1024).toFixed(1);
const groups = [
  { key: 'html', label: 'Page HTML' },
  { key: 'css', label: 'Stylesheets' },
  { key: 'js', label: 'JavaScript' },
  { key: 'icon', label: 'Favicon variants' },
];

function initialAssets(template, dir) {
  const read = (key, names) =>
    [...new Set(names)].map((name) => {
      if (!/^[a-zA-Z0-9_.-]+$/.test(name)) throw Error('Unexpected footprint asset: ' + name);
      return { key, name, bytes: fs.statSync(path.join(dir, name)).size };
    });
  return [
    ...read(
      'css',
      [...template.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/g)].map((m) => m[1]),
    ),
    ...read(
      'js',
      [...template.matchAll(/<script\s+src="([^"]+)"\s*>\s*<\/script\s*>/g)].map((m) => m[1]),
    ),
    ...read(
      'icon',
      [...template.matchAll(/<link\s+rel="icon"[^>]*\s+href="([^"]+)"\s*\/?>/g)].map((m) => m[1]),
    ),
  ];
}

export function renderFootprint(template, dir) {
  const prepared = initialAssets(template, dir);
  const portraitBytes = fs.statSync(path.join(dir, 'headshot.webp')).size;
  const marker = '{{FOOTPRINT_PAYLOAD}}';
  if (template.split(marker).length !== 2) throw Error('Footprint marker is missing or duplicated');
  let html = template;
  // The report is part of the markup being measured. Re-render until the byte count settles.
  for (let i = 0; i < 12; i++) {
    const assets = [{ key: 'html', name: 'index.html', bytes: Buffer.byteLength(html) }, ...prepared];
    const total = assets.reduce((sum, a) => sum + a.bytes, 0);
    const rows = groups
      .map((group) => {
        const files = assets.filter((asset) => asset.key === group.key);
        return { ...group, count: files.length, bytes: files.reduce((sum, a) => sum + a.bytes, 0) };
      })
      .filter((group) => group.count);
    const biggest = assets.reduce((largest, a) => (a.bytes > largest.bytes ? a : largest));
    let offset = 0;
    const segments = rows.map((r, i) => {
      const width = i === rows.length - 1 ? 1000 - offset : Math.round(r.bytes * 1000 / total);
      const x = offset;
      offset += width;
      return `<rect class="footprint-${r.key}" x="${x}" y="0" width="${width}" height="12"/>`;
    }).join('');
    const next = template.replace(
      marker,
      `<section class="footprint-panel footprint-payload" aria-labelledby="footprint-title">
        <p class="eyebrow">01 / BUILD SIZE</p>
        <h3 id="footprint-title">Homepage asset sizes</h3>
        <p class="footprint-weight"><strong data-footprint-bytes="${total}">${formatKiB(total)}</strong><span>KiB raw <i aria-hidden="true">/</i> ${assets.length} files</span></p>
        <div class="footprint-bar" aria-hidden="true"><svg viewBox="0 0 1000 12" preserveAspectRatio="none">${segments}</svg></div>
        <dl class="footprint-legend">${rows.map((r) => `<div data-kind="${r.key}" data-bytes="${r.bytes}"><dt><i class="footprint-swatch footprint-${r.key}" aria-hidden="true"></i>${r.label}<small>${r.count} ${r.count === 1 ? 'file' : 'files'}</small></dt><dd>${formatKiB(r.bytes)} KiB</dd></div>`).join('')}</dl>
        <p class="footprint-detail">Largest single file: <code>${biggest.name}</code>, at ${formatKiB(biggest.bytes)} KiB.</p>
        <p class="footprint-detail">Raw build sizes for the hosted homepage, its linked styles and scripts, and favicon variants (the browser chooses an icon), before compression or caching. The résumé, project pages, SQLite engine, weather responses, the lazy-loaded About portrait, touch/pinned-tab icons and social preview are separate and aren’t included.</p>
        <p class="footprint-detail">About portrait: <code>headshot.webp</code>, at ${formatKiB(portraitBytes)} KiB. Loaded lazily near the About section.</p>
      </section>`,
    );
    if (next === html) return html;
    html = next;
  }
  throw Error('Footprint size did not settle');
}
