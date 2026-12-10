// Construye tv/data/movies.json a partir de tv/data/movie-sources.json.
// Usa Internet Archive para los archivos de video y TMDB para carátulas/sinopsis.
// Uso: node tv/build-movies.js
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SOURCES = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'movie-sources.json'), 'utf8'));
const OUT = path.join(ROOT, 'data', 'movies.json');
const TMDB_KEY = '439c478a771f35c05022f9feabcca01c';
const IA = 'https://archive.org';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url, tries = 4) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'application/json,text/plain,*/*' },
        redirect: 'follow',
      });
      if (res.ok) return await res.json();
      last = new Error(`HTTP ${res.status} ${url}`);
      if (res.status === 404) break;
    } catch (err) {
      last = err;
    }
    await sleep(900 + i * 900);
  }
  throw last || new Error(`No se pudo leer ${url}`);
}

function norm(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function slug(value, year) {
  return `${norm(value).replace(/\s+/g, '-')}-${year}`.replace(/-+/g, '-');
}

function videoFiles(meta) {
  return (meta.files || []).filter((f) => f.name && /\.(mp4|m4v|mkv|webm|ogv)$/i.test(f.name));
}

function qualityOf(file) {
  const h = Number(file.height) || 0;
  if (h >= 1080) return '1080p';
  if (h >= 720) return '720p';
  if (h >= 480) return '480p';
  if (h >= 360) return '360p';
  if (h >= 240) return '240p';
  const match = /(1080|720|480|360|240)p/i.exec(String(file.name || ''));
  return match ? `${match[1]}p` : 'SD';
}

function archiveUrl(identifier, name) {
  const encoded = String(name || '').split('/').map(encodeURIComponent).join('/');
  return `${IA}/download/${encodeURIComponent(identifier)}/${encoded}`;
}

function fileScore(file) {
  const name = String(file.name || '').toLowerCase();
  const size = Number(file.size) || 0;
  const height = Number(file.height) || 0;
  let score = 0;
  if (/\.mp4$/i.test(name)) score += 50;
  else if (/\.m4v$/i.test(name)) score += 35;
  else if (/\.mkv$/i.test(name)) score += 20;
  else if (/\.webm$/i.test(name)) score += 15;
  else score += 5;
  if (/\.ia\.mp4$/i.test(name)) score -= 4;
  if (height >= 1080) score += 12;
  else if (height >= 720) score += 10;
  else if (height >= 480) score += 8;
  else if (height >= 360) score += 6;
  else if (height >= 240) score += 2;
  if (size >= 120 * 1048576 && size <= 1900 * 1048576) score += 6;
  else if (size > 2400 * 1048576) score -= 12;
  else if (size > 0 && size < 110 * 1048576) score -= 8;
  if (String(file.format || '').toLowerCase().includes('h.264')) score += 4;
  return score;
}

function pickFile(meta, entry) {
  const files = videoFiles(meta);
  if (!files.length) return null;
  if (entry.file) {
    const wanted = String(entry.file).toLowerCase();
    const exact = files.find((f) => String(f.name).toLowerCase() === wanted)
      || files.find((f) => String(f.name).toLowerCase().endsWith('/' + wanted))
      || files.find((f) => String(f.name).toLowerCase().endsWith(wanted));
    if (exact) return exact;
  }
  const lengthOk = files.filter((f) => {
    const seconds = Number(f.length) || 0;
    const size = Number(f.size) || 0;
    return seconds >= 2400 || size >= 150 * 1048576;
  });
  const pool = lengthOk.length ? lengthOk : files;
  return pool.slice().sort((a, b) => fileScore(b) - fileScore(a))[0];
}

function sourceFor(meta, entry, label) {
  const file = pickFile(meta, entry);
  if (!file) throw new Error(`Sin video en ${entry.ia}`);
  return {
    name: 'Internet Archive',
    title: label || entry.lang || 'Español',
    lang: label || entry.lang || 'Español',
    quality: entry.quality || qualityOf(file),
    duration: Math.round(Number(file.length) / 60) || null,
    sizeMB: Math.round(Number(file.size) / 1048576) || null,
    url: archiveUrl(entry.ia, file.name),
  };
}

function tmdbSearchUrl(query, year) {
  const params = new URLSearchParams({
    api_key: TMDB_KEY,
    language: 'es-MX',
    query,
    include_adult: 'false',
  });
  if (year) params.set('year', String(year));
  return `https://api.themoviedb.org/3/search/movie?${params.toString()}`;
}

function pickTmdb(results, entry) {
  const wanted = norm(entry.q);
  const year = Number(entry.year) || 0;
  let best = null;
  let bestScore = -1;
  for (const item of results || []) {
    const title = norm(item.title);
    const original = norm(item.original_title);
    const releaseYear = Number(String(item.release_date || '').slice(0, 4)) || 0;
    let score = 0;
    if (title === wanted || original === wanted) score += 60;
    else if (title.includes(wanted) || wanted.includes(title) || original.includes(wanted) || wanted.includes(original)) score += 25;
    if (year && releaseYear === year) score += 50;
    else if (year && Math.abs(releaseYear - year) <= 1) score += 15;
    else if (year && releaseYear) score -= 15;
    if (Number(item.vote_count) > 5) score += 5;
    if (item.poster_path) score += 4;
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return best;
}

async function findTmdb(entry) {
  const queries = [entry.q, entry.original].filter(Boolean);
  const years = [entry.year, null];
  let fallback = null;
  for (const query of queries) {
    for (const year of years) {
      let results = [];
      try {
        results = (await fetchJson(tmdbSearchUrl(query, year))).results || [];
      } catch (err) {
        console.log(`  TMDB búsqueda falló: ${query} (${year || 'sin año'})`);
      }
      const best = pickTmdb(results, entry);
      if (best) {
        if (!fallback) fallback = best;
        if (bestScoreIsGood(best, entry)) return best;
      }
    }
  }
  return fallback;
}

function bestScoreIsGood(item, entry) {
  const wanted = norm(entry.q);
  const title = norm(item.title);
  const original = norm(item.original_title);
  const year = Number(String(item.release_date || '').slice(0, 4)) || 0;
  const titleOk = title === wanted || original === wanted || title.includes(wanted) || wanted.includes(title);
  const yearOk = !entry.year || Math.abs(year - Number(entry.year)) <= 1;
  return titleOk && yearOk;
}

async function findDetails(id) {
  const params = new URLSearchParams({ api_key: TMDB_KEY, language: 'es-MX' });
  let data = await fetchJson(`https://api.themoviedb.org/3/movie/${id}?${params.toString()}`);
  if (!data.overview) {
    try {
      const alt = await fetchJson(`https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_KEY}&language=es`);
      if (alt.overview) data.overview = alt.overview;
    } catch (err) { /* sin sinopsis alternativa */ }
  }
  return data;
}

const metaCache = new Map();

async function archiveMeta(identifier) {
  if (!metaCache.has(identifier)) {
    metaCache.set(identifier, await fetchJson(`${IA}/metadata/${encodeURIComponent(identifier)}`));
  }
  return metaCache.get(identifier);
}

(async () => {
  const movies = [];
  const usedIds = new Set();
  let index = 0;
  for (const entry of SOURCES.movies) {
    index++;
    const prefix = `[${index}/${SOURCES.movies.length}]`;
    try {
      const meta = await archiveMeta(entry.ia);
      const sources = [sourceFor(meta, entry)];
      for (const extra of entry.extra || []) {
        const extraMeta = await archiveMeta(extra.ia);
        sources.push(sourceFor(extraMeta, { ...extra, lang: extra.lang || entry.lang }, extra.lang));
      }

      const tmdb = await findTmdb(entry);
      let details = null;
      if (tmdb) {
        try {
          details = await findDetails(tmdb.id);
        } catch (err) {
          console.log(`${prefix} TMDB detalle falló para ${entry.q}`);
        }
      }

      const year = Number(String((details && details.release_date) || (tmdb && tmdb.release_date) || entry.year).slice(0, 4)) || entry.year;
      let title = (details && details.title) || (tmdb && tmdb.title) || entry.q;
      if (year && new RegExp(`\\s*\\(${year}\\)\\s*$`).test(title)) {
        title = title.replace(new RegExp(`\\s*\\(${year}\\)\\s*$`), '').trim();
      }
      const posterPath = (details && details.poster_path) || (tmdb && tmdb.poster_path);
      const backdropPath = (details && details.backdrop_path) || (tmdb && tmdb.backdrop_path);
      const description = (details && details.overview) || (tmdb && tmdb.overview) || '';
      const runtime = (details && details.runtime) || sources[0].duration || null;
      const genres = ((details && details.genres) || []).map((g) => g.name).filter(Boolean);
      const rating = details && details.vote_average ? Number(details.vote_average.toFixed(1)) : null;
      const country = ((details && details.production_countries) || [])[0];
      const countryCode = (country && country.iso_3166_1) || (entry.catalog === 'cine-mexicano' ? 'MX' : '');
      const archivePoster = `https://archive.org/services/img/${encodeURIComponent(entry.ia)}`;
      const poster = posterPath ? `https://image.tmdb.org/t/p/w500${posterPath}` : archivePoster;
      const background = backdropPath ? `https://image.tmdb.org/t/p/w780${backdropPath}` : poster;

      let id = `cc-${slug(title, year)}`;
      while (usedIds.has(id)) id += '-2';
      usedIds.add(id);

      const movie = {
        id,
        catalog: entry.catalog,
        title,
        originalTitle: (details && details.original_title) || (tmdb && tmdb.original_title) || entry.q,
        year,
        tmdbId: tmdb ? tmdb.id : null,
        description,
        poster,
        background,
        runtime,
        genres: genres.length ? genres : ['Clásico'],
        rating,
        country: countryCode,
        language: entry.lang || 'Español',
        sources,
      };
      movies.push(movie);
      const main = sources[0];
      console.log(`${prefix} OK ${title} (${year}) | ${main.quality} ${main.duration || '?'}min ${main.sizeMB || '?'}MB | TMDB ${tmdb ? tmdb.id : '—'} | ${posterPath ? 'poster' : 'sin póster'}`);
      if (sources.length > 1) console.log(`      fuentes: ${sources.length}`);
    } catch (err) {
      console.log(`${prefix} ERROR ${entry.q} (${entry.year}) [${entry.ia}] ${err.message}`);
    }
  }

  const output = {
    baseUrl: 'https://raw.githubusercontent.com/lludenarabanal-web/nuvio-doramas-clasicos/tv-peru-v1/tv',
    catalogs: SOURCES.catalogs,
    movies,
  };
  fs.writeFileSync(OUT, JSON.stringify(output, null, 2) + '\n');
  console.log(`\nGuardadas ${movies.length} películas en ${OUT}`);
})();
