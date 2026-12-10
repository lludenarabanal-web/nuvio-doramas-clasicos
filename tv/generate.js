// Genera el addon estático TV Perú en Vivo a partir de data/channels.json.
// Uso: node tv/generate.js
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'channels.json'), 'utf8'));
const BASE = String(data.baseUrl || '').replace(/\/+$/, '');
if (!BASE) throw new Error('Falta baseUrl en data/channels.json');

const MOVIES_FILE = path.join(ROOT, 'data', 'movies.json');
const movieData = fs.existsSync(MOVIES_FILE)
  ? JSON.parse(fs.readFileSync(MOVIES_FILE, 'utf8'))
  : { catalogs: [], movies: [] };
const MOVIE_CATALOGS = movieData.catalogs || [];
const MOVIES = movieData.movies || [];

const CATALOGS = [
  { id: 'peru', name: 'TV Perú en Vivo' },
  { id: 'noticias', name: 'Noticias Perú' },
  { id: 'deportes', name: 'Deportes Perú' },
  { id: 'regional', name: 'TV Regional Perú' },
  { id: 'musica', name: 'Música y Cultura Perú' },
  { id: 'cine-series', name: 'Cine y Series' },
  { id: 'noticias-int', name: 'Noticias Internacionales' },
  { id: 'documentales', name: 'Documentales' },
  { id: 'entretenimiento', name: 'Entretenimiento y Kids' },
];

const KIND_LABEL = {
  general: 'General',
  noticias: 'Noticias',
  deportes: 'Deportes',
  musica: 'Música',
  cultura: 'Cultura',
  infantil: 'Infantil',
  religioso: 'Religioso',
  regional: 'Regional',
  cine: 'Cine',
  series: 'Series',
  'noticias-int': 'Noticias',
  documentales: 'Documentales',
  entretenimiento: 'Entretenimiento',
  anime: 'Anime',
  kids: 'Kids',
};

const KIND_DESCRIPTION = {
  general: 'Programación general, noticias y entretenimiento.',
  noticias: 'Noticias y actualidad de Perú.',
  deportes: 'Deportes y fútbol peruano.',
  musica: 'Música peruana y latinoamericana.',
  cultura: 'Cultura, educación y producción peruana.',
  infantil: 'Programación infantil.',
  religioso: 'Programación religiosa.',
  regional: 'Señal regional peruana.',
  cine: 'Películas y cine en español las 24 horas.',
  series: 'Series y novelas en español.',
  'noticias-int': 'Noticias y actualidad internacional en español.',
  documentales: 'Documentales, historia, ciencia y naturaleza.',
  entretenimiento: 'Entretenimiento, música, realities y programación familiar.',
  anime: 'Anime subtitulado y doblado al español.',
  kids: 'Programación infantil y familiar.',
};

const COLORS = {
  general: ['#0b1220', '#1e3a5f'],
  noticias: ['#1a0b12', '#5f1e2a'],
  deportes: ['#0b1a12', '#1e5f3a'],
  musica: ['#160b20', '#4a1e5f'],
  cultura: ['#0b1a1a', '#1e5f5f'],
  infantil: ['#20140b', '#5f3a1e'],
  religioso: ['#12122a', '#3a3a6f'],
  regional: ['#101820', '#2a3a4a'],
  cine: ['#160b0b', '#5f1e1e'],
  series: ['#0b121a', '#1e3a5f'],
  'noticias-int': ['#0b161a', '#1e4a5f'],
  documentales: ['#0b1a12', '#1e4a3a'],
  entretenimiento: ['#1a120b', '#5f3a1e'],
  anime: ['#1a0b1a', '#5f1e5f'],
  kids: ['#1a1a0b', '#5f5f1e'],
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

function posterSvg(name, kind, region) {
  const [from, to] = COLORS[kind] || COLORS.regional;
  const label = KIND_LABEL[kind] || 'General';
  const isInt = region === 'int';
  const header = isInt ? 'TV INTERNACIONAL' : 'TV PERÚ';
  const footer = isInt ? 'LATAM' : 'PERÚ';
  const lines = wrapText(name, 18, 3);
  const fontSize = lines.length >= 3 ? 38 : lines.length === 2 ? 46 : 52;
  const lineHeight = Math.round(fontSize * 1.18);
  const firstY = lines.length === 1 ? 205 : lines.length === 2 ? 185 : 165;
  const tspans = lines
    .map((line, index) => `<tspan x="40" y="${firstY + index * lineHeight}">${xmlEscape(line)}</tspan>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360" role="img" aria-label="${xmlEscape(name)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#bg)"/>
  <circle cx="590" cy="46" r="150" fill="#e11d48" opacity="0.14"/>
  <circle cx="24" cy="344" r="128" fill="#38bdf8" opacity="0.08"/>
  <rect x="40" y="34" width="108" height="32" rx="16" fill="#e11d48"/>
  <circle cx="60" cy="50" r="5" fill="#ffffff"/>
  <text x="76" y="56" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700" fill="#ffffff" letter-spacing="1">EN VIVO</text>
  <text x="40" y="112" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" fill="#94a3b8" letter-spacing="3">${header}</text>
  <text font-family="Arial, Helvetica, sans-serif" font-size="${fontSize}" font-weight="800" fill="#ffffff">${tspans}</text>
  <rect x="40" y="300" width="76" height="4" rx="2" fill="#e11d48"/>
  <text x="40" y="330" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="600" fill="#cbd5e1">${xmlEscape(label)}</text>
  <text x="600" y="330" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" fill="#e11d48" letter-spacing="2">${footer}</text>
</svg>
`;
}

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360" role="img" aria-label="TV en Vivo">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b1220"/>
      <stop offset="1" stop-color="#1e3a5f"/>
    </linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#bg)"/>
  <circle cx="590" cy="46" r="150" fill="#e11d48" opacity="0.16"/>
  <circle cx="24" cy="344" r="128" fill="#38bdf8" opacity="0.08"/>
  <rect x="40" y="34" width="108" height="32" rx="16" fill="#e11d48"/>
  <circle cx="60" cy="50" r="5" fill="#ffffff"/>
  <text x="76" y="56" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700" fill="#ffffff" letter-spacing="1">EN VIVO</text>
  <text x="40" y="190" font-family="Arial, Helvetica, sans-serif" font-size="68" font-weight="800" fill="#ffffff">TV EN VIVO</text>
  <text x="40" y="242" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="#e11d48" letter-spacing="4">PERÚ + INTERNACIONAL</text>
  <text x="40" y="292" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="500" fill="#94a3b8">Canales en español, HTTP directo</text>
  <rect x="40" y="312" width="76" height="4" rx="2" fill="#e11d48"/>
</svg>
`;

function metaPreview(channel) {
  const poster = `${BASE}/posters/${channel.slug}.svg`;
  const kind = KIND_LABEL[channel.kind] || 'General';
  const description = KIND_DESCRIPTION[channel.kind] || KIND_DESCRIPTION.regional;
  return {
    id: channel.id,
    type: 'tv',
    name: channel.name,
    poster,
    posterShape: 'landscape',
    landscapePoster: poster,
    background: poster,
    logo: channel.logo,
    description: `Señal en vivo de ${channel.name}. ${description}`,
    releaseInfo: `${channel.quality} • En vivo`,
    runtime: 'En vivo',
    status: 'En vivo',
    genres: ['En vivo', kind],
    country: channel.country || 'PE',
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
        name: channel.name,
        title: `${channel.quality} • En vivo`,
        description: `Señal en vivo • ${channel.quality}`,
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

function movieMeta(movie) {
  const releaseInfo = movie.year ? String(movie.year) : '';
  const runtime = movie.runtime ? `${movie.runtime} min` : '';
  const meta = {
    id: movie.id,
    type: 'movie',
    name: movie.title,
    poster: movie.poster,
    posterShape: 'poster',
    background: movie.background || movie.poster,
    description: movie.description || `${movie.title} (${movie.year}). Película clásica con audio en español, HTTP directo desde Internet Archive.`,
    releaseInfo,
    genres: movie.genres && movie.genres.length ? movie.genres : ['Clásico'],
    language: 'es',
  };
  if (runtime) meta.runtime = runtime;
  if (movie.country) meta.country = movie.country;
  if (movie.rating) meta.imdbRating = String(movie.rating);
  return meta;
}

function movieStreams(movie) {
  return {
    streams: (movie.sources || []).map((source) => ({
      name: 'Internet Archive',
      title: `${source.quality} · ${source.title || movie.language || 'Español'}`,
      description: [
        source.duration ? `${source.duration} min` : '',
        source.sizeMB ? `${source.sizeMB} MB` : '',
        'HTTP directo',
      ].filter(Boolean).join(' · '),
      url: source.url,
      quality: source.quality,
      behaviorHints: {
        notWebReady: true,
        proxyHeaders: {
          request: {
            'User-Agent': UA,
          },
        },
      },
    })),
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

for (const dir of ['catalog/tv', 'meta/tv', 'stream/tv', 'catalog/movie', 'meta/movie', 'stream/movie', 'posters']) {
  fs.mkdirSync(path.join(ROOT, dir), { recursive: true });
}
cleanGenerated(path.join(ROOT, 'catalog/tv'), '.json');
cleanGenerated(path.join(ROOT, 'meta/tv'), '.json');
cleanGenerated(path.join(ROOT, 'stream/tv'), '.json');
cleanGenerated(path.join(ROOT, 'catalog/movie'), '.json');
cleanGenerated(path.join(ROOT, 'meta/movie'), '.json');
cleanGenerated(path.join(ROOT, 'stream/movie'), '.json');
cleanGenerated(path.join(ROOT, 'posters'), '.svg');

const manifest = {
  id: 'org.lludenarabanal.tvperu',
  version: '1.2.0',
  name: 'TV y Cine en Vivo',
  description: 'TV peruana e internacional en vivo, y cine clásico mexicano e internacional en español. HTTP directo, sin P2P.',
  logo: `${BASE}/assets/logo.svg`,
  types: MOVIES.length ? ['tv', 'movie'] : ['tv'],
  resources: ['catalog', 'meta', 'stream'],
  catalogs: [
    ...CATALOGS.map((catalog) => ({ type: 'tv', id: catalog.id, name: catalog.name })),
    ...MOVIE_CATALOGS.map((catalog) => ({ type: 'movie', id: catalog.id, name: catalog.name })),
  ],
  behaviorHints: { adult: false },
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

for (const catalog of MOVIE_CATALOGS) {
  const items = MOVIES
    .filter((movie) => movie.catalog === catalog.id)
    .map(movieMeta);
  writeJson(path.join(ROOT, 'catalog', 'movie', `${catalog.id}.json`), { metas: items });
  console.log(`catálogo ${catalog.id}: ${items.length} películas`);
}

for (const channel of channels) {
  writeJson(path.join(ROOT, 'meta', 'tv', `${channel.id}.json`), metaDetails(channel));
  writeJson(path.join(ROOT, 'stream', 'tv', `${channel.id}.json`), streamResponse(channel));
  fs.writeFileSync(path.join(ROOT, 'posters', `${channel.slug}.svg`), posterSvg(channel.name, channel.kind, channel.region));
}

for (const movie of MOVIES) {
  writeJson(path.join(ROOT, 'meta', 'movie', `${movie.id}.json`), { meta: movieMeta(movie) });
  writeJson(path.join(ROOT, 'stream', 'movie', `${movie.id}.json`), movieStreams(movie));
}

console.log(`manifest, ${channels.length} canales y ${MOVIES.length} películas generados en ${ROOT}`);
