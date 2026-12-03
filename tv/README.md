# TV Perú en Vivo

Addon estático para Nuvio con **104 canales peruanos en vivo**, en español y por HTTP directo (sin P2P, sin torrent y sin debrid).

## Instalación

Copia esta URL en Nuvio → Perfil → Contenido y descubrimiento → Complementos → Añadir complemento:

```text
https://raw.githubusercontent.com/lludenarabanal-web/nuvio-doramas-clasicos/tv-peru-v1/tv/manifest.json
```

## Filas incluidas

| Fila | Canales | Contenido |
|---|---:|---|
| TV Perú en Vivo | 24 | TV nacional, noticias, deportes, música, infantil y religioso |
| Noticias Perú | 10 | Noticias y actualidad |
| Deportes Perú | 4 | Fútbol y deportes |
| TV Regional Perú | 61 | Señales regionales y locales |
| Música y Cultura Perú | 15 | Música, cultura y educación |

## Canales principales

TV Perú, América TV, Latina, Panamericana TV, ATV, Global TV, Willax TV, ATV Sur, La Tele, Latina Clásicos, TV Perú Noticias, Canal N, RPP TV, Exitosa TV, ATV+, Latina Noticias 24/7, L1 Max, Bicolor+, TV Peruanísima, Cultura 24, Chikitoonz, Peques TV, Bethel TV y Andes Televisión.

## Notas

- Los canales se obtuvieron de la lista pública `iptv-org/iptv` (`pe.m3u`) y se verificaron el **3 de diciembre de 2026** desde una red peruana.
- Se descartaron las señales que no entregaban un playlist HLS válido o que estaban marcadas como `Not 24/7`.
- Algunos canales pueden cambiar de URL, geobloquearse o dejar de emitir sin aviso; es contenido de terceros.
- El addon no aloja video: solo publica la lista de canales y sus enlaces públicos.
- Para regenerar el addon: `node tv/generate.js` (lee `tv/data/channels.json`).

## Estructura

```text
tv/
├── manifest.json
├── catalog/tv/*.json
├── meta/tv/*.json
├── stream/tv/*.json
├── posters/*.svg
├── assets/logo.svg
├── data/channels.json
├── generate.js
└── README.md
```
