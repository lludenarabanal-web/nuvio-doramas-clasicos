// Proveedor general de doramas clasicos desde Internet Archive.
// Prioriza el catalogo "[Videoplaytv]" (audio en espanol) y busca
// automaticamente otros items de Archive cuando el titulo no esta en el mapa.
// Solo HTTP directo: sin torrent, sin P2P, sin debrid.

var TMDB_KEY = "439c478a771f35c05022f9feabcca01c";
var IA = "https://archive.org";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
var STOP = ["the", "a", "an", "of", "and", "to", "in", "la", "el", "los", "las", "de", "del", "y", "en", "un", "una"];

// Titulos conocidos del catalogo Videoplaytv (audio latino).
// La clave es el titulo normalizado; el valor son identificadores de Archive.
var CURATED = {
  "una joya en el palacio": ["videoplaytv-una-joya-en-el-palacio-"],
  "jewel in the palace": ["videoplaytv-una-joya-en-el-palacio-"],
  "dae jang geum": ["videoplaytv-una-joya-en-el-palacio-"],
  "escalera al cielo": ["videoplaytv-escalera-al-cielo-cap"],
  "stairway to heaven": ["videoplaytv-escalera-al-cielo-cap"],
  "el principe del cafe": ["videoplaytv-el-principe-del-cafe"],
  "coffee prince": ["videoplaytv-el-principe-del-cafe"],
  "matame saname": ["videoplaytv-matame-saname"],
  "kill me heal me": ["videoplaytv-matame-saname"],
  "pasta": ["videoplaytv-pasta"],
  "iris": ["videoplaytv-iris"],
  "travesuras de amor": ["videoplaytv-travesuras-de-amor"],
  "my girl": ["videoplaytv-travesuras-de-amor"],
  "sorpresas del destino": ["videoplaytv-sorpresas-del-destino_202110", "videoplaytv-sorpresas-del-destino"],
  "el mas grandioso amor": ["videoplaytv-el-mas-grandioso-amor-"],
  "the greatest love": ["videoplaytv-el-mas-grandioso-amor-"],
  "la reina de los reveses": ["videoplaytv-la-reina-de-las-reinas-"],
  "la reina de las reinas": ["videoplaytv-la-reina-de-las-reinas-"],
  "queen of reversals": ["videoplaytv-la-reina-de-las-reinas-"],
  "mary esta fuera por la noche": ["videoplaytv-mary-casate-conmigo"],
  "mary casate conmigo": ["videoplaytv-mary-casate-conmigo"],
  "mary stayed out all night": ["videoplaytv-mary-casate-conmigo"],
  "el regalo de dios 14 dias": ["videoplaytv-regalo-de-dios-"],
  "regalo de dios": ["videoplaytv-regalo-de-dios-"],
  "god s gift 14 days": ["videoplaytv-regalo-de-dios-"],
  "300 anos de amor": ["videoplaytv-300-anos-de-amor"],
  "queen in hyun s man": ["videoplaytv-300-anos-de-amor"],
  "de nuevo un final feliz": ["videoplaytv-de-nuevo-un-final-feliz-cap-"],
  "mi unica cancion de amor": ["videoplaytv-mi-unica-cancion-de-amor"],
  "my only love song": ["videoplaytv-mi-unica-cancion-de-amor"],
  "el hada de las pesas": ["videoplaytv-el-hada-de-las-pesas-"],
  "el hada del levantamiento de pesas kim bok joo": ["videoplaytv-el-hada-de-las-pesas-"],
  "el vals de primavera": ["videoplaytv-el-vals-de-primavera-"],
  "spring waltz": ["videoplaytv-el-vals-de-primavera-"],
  "sinfonia de amor": ["videoplaytv-sinfonia-de-amor"],
  "una odisea coreana": ["videoplaytv-una-odisea-coreana-"],
  "a korean odyssey": ["videoplaytv-una-odisea-coreana-"],
  "hwayugi": ["videoplaytv-una-odisea-coreana-"],
  "adonis flor de invierno": ["videoplaytv-adonis-flor-de-invierno"],
  "el hombre cenicienta": ["videoplaytv-cinderella-man"],
  "cinderella man": ["videoplaytv-cinderella-man"],
  "mama esta enojada": ["videoplaytv-mama-enojada-"],
  "mama enojada": ["videoplaytv-mama-enojada-"],
  "angry mom": ["videoplaytv-mama-enojada-"],
  "amo a lee tae ri": ["videoplaytv-i-love-lee-tae-ri"],
  "i love lee tae ri": ["videoplaytv-i-love-lee-tae-ri"],
  "belleza juvenil": ["videoplaytv-baby-faced-beauty"],
  "baby faced beauty": ["videoplaytv-baby-faced-beauty"],
  "promesa de amor": ["videoplaytv-promesa-de-amor"],
  "la reina de las esposas": ["videoplaytv-la-reina-de-las-esposas"],
  "el principe de la pasta": ["videoplaytv-el-principe-de-la-pasta"],
  "7 primeros besos": ["videoplaytv-7-primeros-besos"],
  "7 first kisses": ["videoplaytv-7-primeros-besos"],
  "sindrome": ["videoplaytv-sindrome-"],
  "manni": ["videoplaytv-manni"],
  "manny": ["videoplaytv-manni"]
};

var metaCache = {};

function norm(s) {
  s = String(s || "").toLowerCase();
  s = s.replace(/[áàäâã]/g, "a").replace(/[éèëê]/g, "e").replace(/[íìïî]/g, "i")
       .replace(/[óòöôõ]/g, "o").replace(/[úùüû]/g, "u").replace(/ñ/g, "n")
       .replace(/ç/g, "c");
  return s.replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
}

function unique(arr) {
  var out = [], seen = {};
  for (var i = 0; i < arr.length; i++) {
    var v = arr[i];
    if (!v) continue;
    var k = norm(v);
    if (!k || seen[k]) continue;
    seen[k] = 1;
    out.push(v);
  }
  return out;
}

function fetchJson(url) {
  return fetch(url, {
    headers: { "User-Agent": UA, "Accept": "application/json,text/plain,*/*" },
    redirect: "follow"
  }).then(function (res) {
    if (!res.ok) throw new Error("HTTP " + res.status + " " + url);
    return res.json();
  });
}

function tmdb(path, lang) {
  var sep = path.indexOf("?") >= 0 ? "&" : "?";
  return fetchJson("https://api.themoviedb.org/3/" + path + sep + "api_key=" + TMDB_KEY + "&language=" + (lang || "es-MX"));
}

function getInfo(tmdbId, isTv) {
  var endpoint = isTv ? "tv" : "movie";
  return tmdb(endpoint + "/" + tmdbId).then(function (d) {
    var titles = [isTv ? d.name : d.title, isTv ? d.original_name : d.original_title];
    var info = {
      titles: unique(titles),
      year: String((isTv ? d.first_air_date : d.release_date) || "").slice(0, 4),
      episodes: Number(d.number_of_episodes) || 0,
      seasons: Number(d.number_of_seasons) || 1
    };
    return tmdb(endpoint + "/" + tmdbId + "/alternative_titles").then(function (alt) {
      var list = (alt && (alt.titles || alt.results)) || [];
      for (var i = 0; i < list.length; i++) {
        var code = list[i].iso_3166_1 || "";
        if (code === "ES" || code === "MX" || code === "AR" || code === "US" || code === "CL" || code === "CO") {
          info.titles.push(list[i].title);
        }
      }
      info.titles = unique(info.titles);
      return info;
    }).catch(function () { return info; });
  });
}

function searchArchive(title) {
  var clean = String(title || "").replace(/["\\]/g, " ").trim();
  if (!clean) return Promise.resolve([]);
  var q = 'title:("' + clean + '") AND mediatype:movies';
  var url = IA + "/advancedsearch.php?q=" + encodeURIComponent(q) +
    "&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=year&fl%5B%5D=downloads" +
    "&rows=50&output=json";
  return fetchJson(url).then(function (j) {
    var docs = (j.response && j.response.docs) || [];
    if (docs.length) return docs;
    var toks = norm(clean).split(" ").filter(function (w) {
      return w.length > 2 && STOP.indexOf(w) < 0;
    });
    if (!toks.length) return [];
    var q2 = "title:(" + toks.join(" AND ") + ") AND mediatype:movies";
    var url2 = IA + "/advancedsearch.php?q=" + encodeURIComponent(q2) +
      "&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=year&fl%5B%5D=downloads" +
      "&rows=50&output=json";
    return fetchJson(url2).then(function (j2) {
      return (j2.response && j2.response.docs) || [];
    });
  }).catch(function () { return []; });
}

function scoreItem(item, title, year) {
  var it = norm(item.title || item.identifier);
  var nt = norm(title);
  if (!it || !nt) return 0;
  var s = 0;
  if (it === nt) s = 100;
  else if (it.indexOf(nt) >= 0 || nt.indexOf(it) >= 0) s = 80;
  else {
    var a = nt.split(" "), b = it.split(" "), common = 0;
    for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) >= 0) common++;
    s = common * 12;
  }
  if (/^videoplaytv/i.test(item.identifier || "")) s += 25;
  if (year && item.year && String(item.year) === String(year)) s += 10;
  if (/english|eng sub|subtitulad|tagalog|thai|turco|sub indo/i.test(item.title || "")) s -= 70;
  if (/trailer|sample|clip|teaser/i.test(item.title || "")) s -= 50;
  if (Number(item.downloads) > 1000) s += 5;
  return s;
}

function findItem(info, episode) {
  var titles = info.titles || [];
  // 1. Catalogo curado
  for (var i = 0; i < titles.length; i++) {
    var ids = CURATED[norm(titles[i])];
    if (ids && ids.length) {
      return Promise.resolve({ identifier: ids[0], title: titles[i], curated: true });
    }
  }
  // 2. Busqueda en Archive por titulo en espanol, original y alternativos
  var searches = [];
  for (var j = 0; j < Math.min(titles.length, 4); j++) searches.push(searchArchive(titles[j]));
  return Promise.all(searches).then(function (results) {
    var all = [], seen = {};
    var epNum = Number(episode) || 0;
    for (var r = 0; r < results.length; r++) {
      for (var k = 0; k < results[r].length; k++) {
        var d = results[r][k];
        if (!d.identifier || seen[d.identifier]) continue;
        seen[d.identifier] = 1;
        d._score = scoreItem(d, titles[0], info.year);
        if (epNum > 0) {
          d._ep = episodeFromName(d.identifier + " " + (d.title || ""));
          if (d._ep === epNum) d._score += 60;
          if (d._ep > 0 && d._ep !== epNum) d._score -= 120;
          if (/sonata-de-invierno|capitulo|cap\.?\s*\d/i.test(d.identifier + " " + (d.title || ""))) d._score += 15;
        }
        if (/arab|egy|urdu|hindi|tagalog|thai|viet|english|eng sub|subtitulad/i.test(d.title || "")) d._score -= 60;
        if (/\.mp-4|mp 4/i.test(d.identifier + " " + (d.title || ""))) d._score -= 40;
        all.push(d);
      }
    }
    all.sort(function (a, b) { return b._score - a._score; });
    if (!all.length || all[0]._score < 25) return null;
    return { identifier: all[0].identifier, title: all[0].title, curated: false };
  });
}

function getMeta(identifier) {
  if (metaCache[identifier]) return Promise.resolve(metaCache[identifier]);
  return fetchJson(IA + "/metadata/" + encodeURIComponent(identifier)).then(function (j) {
    metaCache[identifier] = j;
    return j;
  });
}

function videoFiles(meta) {
  var files = (meta.files || []).filter(function (f) {
    return f.name && /\.(mp4|m4v|mkv|webm|ogv)$/i.test(f.name);
  });
  if (!files.length) {
    files = (meta.files || []).filter(function (f) {
      return f.name && /\.(mpg|mpeg|avi)$/i.test(f.name);
    });
  }
  files.sort(function (a, b) {
    var x = String(a.name).toLowerCase(), y = String(b.name).toLowerCase();
    return x < y ? -1 : (x > y ? 1 : 0);
  });
  return files;
}

function episodeFromName(name) {
  var base = String(name || "").split("/").pop().replace(/\.[a-z0-9]+$/i, "");
  var patterns = [
    /\b(?:cap(?:itulo|ítulo)?|episode|episodio|ep)\s*[._-]?\s*0*(\d{1,4})\b/i,
    /\bS\d{1,2}\s*E\s*0*(\d{1,4})\b/i,
    /\b(\d{1,2})\s*[xX]\s*[-_. ]?\s*0*(\d{1,4})\b/,
    /\b(?:parte|part)\s*0*(\d{1,2})\b/i
  ];
  for (var i = 0; i < patterns.length; i++) {
    var m = base.match(patterns[i]);
    if (m) return Number(m[m.length - 1]);
  }
  var tail = base.match(/(?:^|[^0-9])(\d{1,4})\s*$/);
  if (tail) return Number(tail[1]);
  return 0;
}

function fileRank(f) {
  var n = String(f.name || "").toLowerCase();
  var r = 0;
  if (/\.mp4$/.test(n)) r = 5;
  else if (/\.mkv$/.test(n)) r = 4;
  else if (/\.webm$/.test(n)) r = 3;
  else if (/\.ogv$/.test(n)) r = 2;
  else r = 1;
  if (String(f.format || "").toLowerCase().indexOf("h.264") >= 0) r += 2;
  return r;
}

function pickEpisode(files, episode, totalEpisodes) {
  var map = {}, unnumbered = [];
  for (var i = 0; i < files.length; i++) {
    var ep = episodeFromName(files[i].name);
    if (ep > 0) {
      if (!map[ep] || fileRank(files[i]) > fileRank(map[ep])) map[ep] = files[i];
    } else {
      unnumbered.push(files[i]);
    }
  }
  if (map[episode]) return map[episode];
  if (unnumbered.length === files.length && files.length >= episode) return files[episode - 1];
  if (totalEpisodes && files.length >= episode && Object.keys(map).length === 0) return files[episode - 1];
  return null;
}

function qualityOf(file) {
  var h = Number(file.height) || 0;
  if (h >= 1080) return "1080p";
  if (h >= 720) return "720p";
  if (h >= 480) return "480p";
  if (h >= 360) return "360p";
  if (h >= 240) return "240p";
  var m = /(1080|720|480|360|240)p/i.exec(String(file.name || ""));
  return m ? m[1] + "p" : "480p";
}

function archiveUrl(identifier, name) {
  var parts = String(name || "").split("/").map(function (p) {
    return encodeURIComponent(p);
  });
  return IA + "/download/" + encodeURIComponent(identifier) + "/" + parts.join("/");
}

function getStreams(tmdbId, mediaType, season, episode) {
  var isTv = mediaType === "tv" || mediaType === "series";
  if (String(tmdbId) === "333") return Promise.resolve([]); // joya.js ya cubre esta serie
  if (isTv && Number(season) !== 1) return Promise.resolve([]);

  var infoRef = null;
  return getInfo(tmdbId, isTv).then(function (info) {
    infoRef = info;
    return findItem(info, isTv ? Number(episode) : 0);
  }).then(function (item) {
    if (!item) return [];
    return getMeta(item.identifier).then(function (meta) {
      var files = videoFiles(meta);
      if (!files.length) return [];
      var chosen = null;
      if (isTv) {
        chosen = pickEpisode(files, Number(episode), infoRef.episodes);
        if (!chosen && files.length === 1) {
          var itemEp = episodeFromName(item.identifier + " " + (item.title || ""));
          if (item.curated || itemEp === Number(episode) || infoRef.episodes <= 1) chosen = files[0];
        }
      } else {
        chosen = files.slice().sort(function (a, b) {
          return (Number(b.size) || 0) - (Number(a.size) || 0);
        })[0];
      }
      if (!chosen) return [];
      var title = (meta.metadata && meta.metadata.title) || item.title || "Dorama clasico";
      return [{
        name: "Doramas Clasicos ES",
        title: title + " · Audio español · Internet Archive",
        url: archiveUrl(item.identifier, chosen.name),
        quality: qualityOf(chosen),
        headers: { "User-Agent": UA }
      }];
    });
  }).catch(function (err) {
    console.log("[Clasicos] " + (err && err.message ? err.message : err));
    return [];
  });
}

module.exports = { getStreams: getStreams };
