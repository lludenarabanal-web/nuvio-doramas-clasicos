// Proveedor exclusivo para "Una joya en el palacio" (TMDB 333)
// Fuente: Internet Archive, audio en español, HTTP directo (sin P2P).
var ARCHIVE_BASE = "https://archive.org/download/videoplaytv-una-joya-en-el-palacio-/Una%20joya%20en%20el%20palacio/";
var MISSING = [37, 38, 44, 48];

function pad2(n) {
  return (n < 10 ? "0" : "") + n;
}

function getStreams(tmdbId, mediaType, season, episode) {
  if (String(tmdbId) !== "333") return Promise.resolve([]);
  if (mediaType !== "tv" && mediaType !== "series") return Promise.resolve([]);
  if (Number(season) !== 1) return Promise.resolve([]);

  var ep = Number(episode);
  if (!ep || ep < 1 || ep > 54) return Promise.resolve([]);
  if (MISSING.indexOf(ep) !== -1) return Promise.resolve([]);

  var file = "[Videoplaytv]Una joya en el palacio Cap " + pad2(ep) + ".mp4";
  var url = ARCHIVE_BASE + encodeURIComponent(file);

  return Promise.resolve([{
    name: "Una joya en el palacio (Español)",
    title: "Audio español · Internet Archive",
    url: url,
    quality: "480p",
    headers: {
      "User-Agent": "Mozilla/5.0"
    }
  }]);
}

module.exports = { getStreams: getStreams };
