// Genera el addon estático TV +18 en Vivo a partir de data/channels.json.
// Uso: node tv-adult/generate.js
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'channels.json'), 'utf8'));
const BASE = String(data.baseUrl || '').replace(/\/+$/, '');
if (!BASE) throw new Error('Falta baseUrl en data/channels.json');

const CATALOGS = [
  { id: 'all', name: 'Canales +18 en Vivo' },
  { id: 'latina', name: 'Latina +18' },
  { id: 'asian', name: 'Asiáticos +18' },
  { id: 'cams', name: 'Cámaras en Vivo +18' },
];

const COLORS = {
  adult: ['#16070d', '#4a1024'],
  latina: ['#1a0b12', '#5f1e2a'],
  asian: ['#0b1517', '#174a4a'],
  cams: ['#0b121a', '#1e3a5f'],
};

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text, maxChars, maxLines = 3) {
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? current + ' ' + word : word;
    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    current = word;
    while (current.length > maxChars) {
      lines.push(current.slice(0, maxChars));
      current = current.slice(maxChars);
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  const rest = lines.slice(maxLines - 1).join(' ');
  kept[maxLines - 1] = rest.length > maxChars
    ? rest.slice(0, Math.max(0, maxChars - 1)).trimEnd() + '…'
    : rest;
  return kept;
}

function posterSvg(channel) {
  const isLatina = channel.categories.includes('latina');
  const isAsian = channel.categories.includes('asian');
  const isCams = channel.categories.includes('cams');
  const palette = isCams ? COLORS.cams : isAsian ? COLORS.asian : isLatina ? COLORS.latina : COLORS.adult;
  const [from, to] = palette;
  const lines = wrapText(channel.name, 18, 3);
  const fontSize = lines.length >= 3 ? 38 : lines.length === 2 ? 46 : 52;
  const lineHeight = Math.round(fontSize * 1.18);
  const firstY = lines.length === 1 ? 205 : lines.length === 2 ? 185 : 165;
  const tspans = lines
    .map((line, index) => `<tspan x="40" y="${firstY + index * lineHeight}">${xmlEscape(line)}</tspan>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360" role="img" aria-label="${xmlEscape(channel.name)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#bg)"/>
  <circle cx="590" cy="46" r="150" fill="#e11d48" opacity="0.16"/>
  <circle cx="24" cy="344" r="128" fill="#a855f7" opacity="0.10"/>
  <rect x="40" y="34" width="96" height="32" rx="16" fill="#e11d48"/>
  <text x="58" y="56" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="800" fill="#ffffff" letter-spacing="1">+18</text>
  <text x="152" y="56" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700" fill="#fecdd3" letter-spacing="2">EN VIVO</text>
  <text x="40" y="112" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" fill="#94a3b8" letter-spacing="3">TV PARA ADULTOS</text>
  <text font-family="Arial, Helvetica, sans-serif" font-size="${fontSize}" font-weight="800" fill="#ffffff">${tspans}</text>
  <rect x="40" y="300" width="76" height="4" rx="2" fill="#e11d48"/>
  <text x="40" y="330" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="600" fill="#cbd5e1">${isCams ? 'Cámaras en vivo' : isAsian ? 'Asiáticos' : isLatina ? 'Latina' : 'Canal +18'}</text>
  <text x="600" y="330" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" fill="#e11d48" letter-spacing="2">SOLO ADULTOS</text>
</svg>
`;
}

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360" role="img" aria-label="TV +18 en Vivo">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#16070d"/>
      <stop offset="1" stop-color="#4a1024"/>
    </linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#bg)"/>
  <circle cx="590" cy="46" r="150" fill="#e11d48" opacity="0.18"/>
  <circle cx="24" cy="344" r="128" fill="#a855f7" opacity="0.10"/>
  <rect x="40" y="34" width="96" height="34" rx="17" fill="#e11d48"/>
  <text x="58" y="57" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="800" fill="#ffffff" letter-spacing="1">+18</text>
  <text x="152" y="57" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700" fill="#fecdd3" letter-spacing="2">EN VIVO</text>
  <text x="40" y="190" font-family="Arial, Helvetica, sans-serif" font-size="68" font-weight="800" fill="#ffffff">TV +18</text>
  <text x="40" y="242" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#e11d48" letter-spacing="3">CANALES PARA ADULTOS</text>
  <text x="40" y="292" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="500" fill="#94a3b8">HTTP directo • Solo mayores de 18 años</text>
  <rect x="40" y="312" width="76" height="4" rx="2" fill="#e11d48"/>
</svg>
`;

function metaPreview(channel) {
  const poster = `${BASE}/posters/${channel.slug}.svg`;
  return {
    id: channel.id,
    type: 'tv',
    name: channel.name,
    poster,
    posterShape: 'landscape',
    landscapePoster: poster,
    background: poster,
    logo: poster,
    description: `Canal para adultos (+18) en vivo. ${channel.name}. Contenido exclusivo para mayores de 18 años.`,
    releaseInfo: `${channel.quality} • En vivo`,
    runtime: 'En vivo',
    status: 'En vivo',
    genres: ['+18', 'En vivo'],
    language: 'es',
  };
}

function metaDetails(channel) {
  return { meta: metaPreview(channel) };
}

function streamResponse(channel) {
  return {
    streams: [
      {
        name: 'TV +18 en Vivo',
        title: `${channel.name} • ${channel.quality}`,
        description: 'Señal en vivo para adultos (+18).',
        url: channel.url,
        behaviorHints: {
          notWebReady: true,
          proxyHeaders: {
            request: {
              'User-Agent': UA,
            },
          },
        },
      },
    ],
  };
}

function writeJson(file, value) {
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
}

function cleanGenerated(dir, extension) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir)) {
    if (entry.endsWith(extension)) fs.unlinkSync(path.join(dir, entry));
  }
}

const channels = data.channels
  .slice()
  .sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name, 'es'));

for (const dir of ['catalog/tv', 'meta/tv', 'stream/tv', 'posters', 'assets']) {
  fs.mkdirSync(path.join(ROOT, dir), { recursive: true });
}
cleanGenerated(path.join(ROOT, 'catalog/tv'), '.json');
cleanGenerated(path.join(ROOT, 'meta/tv'), '.json');
cleanGenerated(path.join(ROOT, 'stream/tv'), '.json');
cleanGenerated(path.join(ROOT, 'posters'), '.svg');

const manifest = {
  id: 'org.lludenarabanal.tvadult',
  version: '1.1.0',
  name: 'TV +18 en Vivo',
  description: 'Canales para adultos (+18) en vivo por HTTP directo: latinos, asiáticos, internacionales y cámaras en vivo. No requiere audio en español. Solo para mayores de edad.',
  logo: `${BASE}/assets/logo.svg`,
  types: ['tv'],
  resources: ['catalog', 'meta', 'stream'],
  catalogs: CATALOGS.map((catalog) => ({ type: 'tv', id: catalog.id, name: catalog.name })),
  behaviorHints: { adult: true },
};
writeJson(path.join(ROOT, 'manifest.json'), manifest);
fs.writeFileSync(path.join(ROOT, 'assets', 'logo.svg'), logoSvg);

for (const catalog of CATALOGS) {
  const items = channels
    .filter((channel) => channel.categories.includes(catalog.id))
    .map(metaPreview);
  writeJson(path.join(ROOT, 'catalog', 'tv', `${catalog.id}.json`), { metas: items });
  console.log(`catálogo ${catalog.id}: ${items.length} canales`);
}

for (const channel of channels) {
  writeJson(path.join(ROOT, 'meta', 'tv', `${channel.id}.json`), metaDetails(channel));
  writeJson(path.join(ROOT, 'stream', 'tv', `${channel.id}.json`), streamResponse(channel));
  fs.writeFileSync(path.join(ROOT, 'posters', `${channel.slug}.svg`), posterSvg(channel));
}

console.log(`manifest y ${channels.length} canales generados en ${ROOT}`);
