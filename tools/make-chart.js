// Inline SVG horizontal bar chart for articles, from real data with a cited source.
// Usage: node tools/make-chart.js <chart.json>   -> prints a <figure> to stdout
// chart.json: {"title":"…","unit":"$"|"%"|"","decimals":0,
//              "rows":[{"label":"…","value":123,"highlight":true}],
//              "note":"optional footnote","source":"Name of source","sourceUrl":"https://…"}
const fs = require('fs');
const c = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = v => {
  const n = Number(v).toLocaleString('en-US', { minimumFractionDigits: c.decimals || 0, maximumFractionDigits: c.decimals || 0 });
  return c.unit === '$' ? '$' + n : c.unit === '%' ? n + '%' : n + (c.unit || '');
};

const W = 760, labelW = 250, valueW = 90, rowH = 40, top = 12;
const barMax = W - labelW - valueW - 16;
const max = Math.max(...c.rows.map(r => r.value));
const H = top + c.rows.length * rowH + 8;

const rows = c.rows.map((r, i) => {
  const y = top + i * rowH;
  const w = Math.max(2, Math.round((r.value / max) * barMax));
  const fill = r.highlight ? '#c9a84c' : '#1a2744';
  return `<g><text x="${labelW - 12}" y="${y + 24}" text-anchor="end" font-size="15" fill="#334">${esc(r.label)}</text>` +
    `<rect x="${labelW}" y="${y + 7}" width="${w}" height="26" rx="4" fill="${fill}"/>` +
    `<text x="${labelW + w + 8}" y="${y + 25}" font-size="15" font-weight="700" fill="#0d1526">${esc(fmt(r.value))}</text></g>`;
}).join('\n    ');

const summary = c.rows.map(r => `${r.label}: ${fmt(r.value)}`).join('; ');
const out = `<figure class="data-chart" style="margin:32px 0;padding:20px 20px 14px;background:#f8f6f1;border:1px solid #e8e2d4;border-radius:12px">
  <div style="font-family:'Playfair Display',Georgia,serif;font-size:1.05rem;font-weight:700;color:#0d1526;margin-bottom:10px">${esc(c.title)}</div>
  <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(c.title + '. ' + summary)}" style="display:block;max-width:100%;height:auto;font-family:'DM Sans',Arial,sans-serif">
    <title>${esc(c.title)}</title>
    ${rows}
  </svg>
  <figcaption style="font-size:13px;color:#666;margin-top:8px">${c.note ? esc(c.note) + ' ' : ''}Source: <a href="${esc(c.sourceUrl)}" rel="noopener" target="_blank">${esc(c.source)}</a>.</figcaption>
</figure>`;
process.stdout.write(out + '\n');
