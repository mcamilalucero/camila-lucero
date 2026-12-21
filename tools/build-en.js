// Genera la versión en inglés (carpeta en/) a partir de las páginas en español.
// Uso, desde la carpeta del repositorio:  node tools/build-en.js
// Los textos se traducen en tools/en.txt. Si falta alguno, el script lo muestra y no escribe nada.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), base = 'https://mcamilalucero.github.io/camila-lucero/';

const map = new Map();
const lines = fs.readFileSync(path.join(__dirname, 'en.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim() && !l.startsWith('#'));
if (lines.length % 2) throw new Error('en.txt: hay una línea en español sin su traducción');
for (let i = 0; i < lines.length; i += 2) map.set(lines[i].trim(), lines[i + 1].trim());

// Nombres propios y textos que quedan igual en los dos idiomas.
const same = new Set(`camila lucero|CAMILA MARTINA LUCERO|Camila Martina Lucero|Camila Lucero — Portfolio|Venus Clothing|Venus Clothing — Camila Lucero|VENUS|CLOTHING|Facundo y Chavela|Facundo y Chavela — Camila Lucero|Facundo|y Chavela|@facundoychavela|Francisca Paesano|Francisca Paesano — Camila Lucero|Francisca|Paesano|Horizonte de sucesos|Detrás de la ventana|Alguien con quien hablar|Rojo|Feliz cumpleaños|Sin Sulfito Producciones|FADU — UBA · 0:51|Color|m.camilalucero@gmail.com|LinkedIn|Reels|Videos|Banners|Series|Board racks|SOCIAL MEDIA / CONTENT / COMMUNITY|SOCIAL MEDIA / REELS|PAID MEDIA / CREATIVE / META ADS|Community Manager · Freelance|Community Manager|Freelance|Social Media & E-commerce Manager|Social Media & Content|Paid Media & Creative|Paid Media &|Paid Media|Social Media|Content|Video|Customer Experience|e-commerce|E-commerce|Tiendanube · Mercado Libre|Meta Ads · Instagram Ads · Facebook Ads|Instagram · Facebook|Luzzi Digital|Leader Crew|02 / REELS & TIKTOK|REELS / TIKTOK|E-COMMERCE / BANNERS|E-COMMERCE / VENUS CLOTHING|Venus Clothing: POV|Venus Clothing: Showroom|Venus Clothing: Ops Reina|Venus Clothing: Reel 06|website|summary_large_image|width=device-width, initial-scale=1`.split('|'));
const prefixes = [['Ampliar: ', 'Enlarge: '], ['Ver caso: ', 'View case: '], ['Ver: ', 'View: '], ['Reproducir ', 'Play ']];

const missing = new Set();
function tr(raw) {
  const s = raw.replace(/\s+/g, ' ').trim();
  if (map.has(s)) return raw.match(/^\s*/)[0] + map.get(s) + raw.match(/\s*$/)[0];
  if (!/\p{L}|\d,\d/u.test(s) || same.has(s) || /^https?:/.test(s)) return raw;
  for (const [es, en] of prefixes) if (s.startsWith(es)) return en + tr(s.slice(es.length));
  missing.add(s);
  return raw;
}

const out = {};
for (const f of fs.readdirSync(root).filter(f => f.endsWith('.html'))) {
  let h = fs.readFileSync(path.join(root, f), 'utf8');
  const kept = [];
  h = h.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, m => `<x-keep-${kept.push(m) - 1}>`);
  h = h.replace(/<div class="lang-switch"[\s\S]*?<\/div>/, m => `<x-keep-${kept.push(m.replace(/<a[\s\S]*<\/a>/, `<a href="../${f}" lang="es" hreflang="es" aria-label="Ver en español">ES</a><span aria-current="true">EN</span>`).replace(/<span aria-current="true">ES<\/span>/, '').replace('Idioma', 'Language')) - 1}>`);
  h = h.replace('Fotografía<br>de producto', 'Product<br>photography').replace('Product<br>photography', '<x-pp>');
  h = h.replace('Audio<br>visual', '<x-film>');
  h = h.replace(/>([^<]+)</g, (_, t) => '>' + tr(t) + '<');
  h = h.replace(/(\s(?:alt|aria-label|title|placeholder|content)=")([^"]*)"/g, (_, a, t) => a + tr(t) + '"');
  h = h.replace('<x-film>', 'Film').replace('<x-pp>', 'Product<br>photography').replace(/<x-keep-(\d+)>/g, (_, i) => kept[i]);
  h = h.replace(/(src|href|poster)="(media\/|styles\.css|site\.js)/g, '$1="../$2');
  h = h.replace('<html lang="es">', '<html lang="en">').replace('content="es_AR"', 'content="en_US"');
  const page = f === 'index.html' ? '' : f;
  h = h.replace(`rel="canonical" href="${base}${page}"`, `rel="canonical" href="${base}en/${page}"`).replace(`property="og:url" content="${base}${page}"`, `property="og:url" content="${base}en/${page}"`);
  out[f] = h;
}
missing.delete('es_AR');
if (missing.size) { console.error('Faltan traducir en tools/en.txt:\n' + [...missing].join('\n')); process.exit(1); }
fs.mkdirSync(path.join(root, 'en'), { recursive: true });
for (const f in out) fs.writeFileSync(path.join(root, 'en', f), out[f]);
console.log('Listo: ' + Object.keys(out).length + ' páginas en en/');
