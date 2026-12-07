// Integrate a finished article into the site (see CLAUDE.md §6).
// Usage: node tools/publish-article.js <card.json> [YYYY-MM-DD]
// card.json: {"slug","section","cat","title","shortTitle","desc","min","tags":[...] (optional)}
// Idempotent: does nothing for a file that already mentions the slug.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const P = (...a) => path.join(ROOT, ...a);
const c = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const date = process.argv[3] || new Date().toISOString().slice(0, 10);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthLabel = MON[+date.slice(5, 7) - 1] + ' ' + date.slice(0, 4);
const url = `https://mbafinanceguide.com/${c.slug}/`;
const jsq = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const html = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

for (const f of [P(c.slug, 'index.html'), P('images', c.slug + '.jpg')])
  if (!fs.existsSync(f)) throw new Error('missing ' + f);

function edit(file, fn) {
  const raw = fs.readFileSync(P(file), 'utf8');
  const crlf = raw.includes('\r\n');
  const s = raw.split('\r\n').join('\n');
  if (s.includes(`/${c.slug}/`) || s.includes(`'${c.slug}'`)) { console.log('skip (already there)', file); return; }
  const out = fn(s);
  if (out === s) throw new Error('no change made in ' + file);
  fs.writeFileSync(P(file), crlf ? out.split('\n').join('\r\n') : out);
  console.log('updated', file);
}

// 1. sitemap
edit('sitemap.xml', s => s.replace('</urlset>',
  `\n  <url>\n    <loc>${url}</loc>\n    <lastmod>${date}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.90</priority>\n  </url>\n</urlset>`));

// 2. homepage: HOME_ARTICLES, PAGE_TITLES, prerendered grid
edit('index.html', s => {
  s = s.replace('const HOME_ARTICLES = [\n',
    `const HOME_ARTICLES = [\n  {id:'${c.slug}', artId:'${c.slug}', img:'/images/${c.slug}.jpg', badge:'NEW', cat:'${jsq(c.cat)}', date:'${monthLabel}', min:${c.min}, title:'${jsq(c.title)}', desc:'${jsq(c.desc)}'},\n`);
  s = s.replace(/(\n  'mba-finance-careers-2026':)/, `\n  '${c.slug}': '${jsq(c.shortTitle)} | MBA Finance Guide',$1`);
  const A = eval(s.match(/const HOME_ARTICLES = (\[[\s\S]*?\n\]);/)[1]);
  const cards = A.slice(0, 9).map(a => `
    <article class="card">
      <div class="card-img" style="background-image:url('${a.img}');background-size:cover;background-position:center">
        <div class="card-img-inner">${a.badge}</div>
        <span class="card-cat">${a.cat}</span>
      </div>
      <div class="card-body">
        <div class="card-meta"><span>${a.date}</span><span>·</span><span>${a.min} min</span></div>
        <h3><a href="/${a.id}/" >${a.title}</a></h3>
        <p>${a.desc}</p>
        <div class="card-footer">
          <a href="/${a.id}/" class="read-more" >Read article →</a>
          <span class="read-time">${a.min} min</span>
        </div>
      </div>
    </article>`).join('');
  return s.replace(/(<div class="grid" id="home-articles-grid">)[\s\S]*?(\n<\/div>\n)/, (m, a, b) => a + cards + b);
});

// 3. section page: card first in the grid
const marker = 'grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:28px">\n';
edit(path.join(c.section, 'index.html'), s => s.replace(marker, marker + `
        <a href="/${c.slug}/" style="text-decoration:none;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.07);transition:transform 0.2s,box-shadow 0.2s;display:block" onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='0 8px 28px rgba(0,0,0,0.13)'" onmouseout="this.style.transform='';this.style.boxShadow='0 2px 12px rgba(0,0,0,0.07)'">
          <div style="background:var(--gold);padding:4px 10px;font-size:11px;font-weight:700;color:var(--navy);display:inline-block;border-radius:0 0 6px 0">NEW</div>
          <img src="/images/${c.slug}.jpg" alt="${html(c.shortTitle)}" width="1200" height="675" loading="lazy" style="width:100%;height:180px;object-fit:cover">
          <div style="padding:20px"><span style="font-size:11px;font-weight:700;color:var(--gold-ink);letter-spacing:1px;text-transform:uppercase">${html(c.cat)}</span><h2 style="font-family:'Playfair Display',serif;font-size:1.1rem;color:var(--navy);margin:8px 0 10px;line-height:1.4">${html(c.title)}</h2><p style="font-size:14px;color:#555;line-height:1.6;margin:0">${html(c.desc)}</p></div>
        </a>
`));

// 4. indexing list and social publish tool
edit(path.join('Articulos', 'indexar.txt'), s => {
  const n = Math.max(0, ...[...s.matchAll(/^(\d+)\./gm)].map(m => +m[1])) + 1;
  return s.replace(/\n*$/, '\n') + `${n}. ${url}\n`;
});
const tags = (c.tags || []).map(t => `'${jsq(t)}'`).join(',');
edit('publish-tool.html', s => s.replace('const ARTICLES = [\n',
  `const ARTICLES = [\n  { id:'${c.slug}', img:'images/${c.slug}.jpg',\n    title:'${jsq(c.title)}',\n    cat:'${jsq(c.cat)}', tags:[${tags}] },\n\n`));
