# Doramas Clásicos ES — repositorio para Nuvio

Repositorio de plugins (scrapers) y del addon **TV y Cine en Vivo** para **Nuvio**,
servidos por **HTTP directo** desde Internet Archive. Sin torrent, sin P2P y sin debrid.

## Contenido

- `manifest.json` — manifiesto del repositorio de plugins (v1.2.0).
- `joya.js` — proveedor específico de *Una joya en el palacio* (TMDB 333).
  - 54 episodios; en la copia de Internet Archive faltan el 37 y el 38.
  - Audio español, sin subtítulos en inglés incrustados.
- `clasicos.js` — proveedor general de doramas clásicos.
  - Prioriza el catálogo de Videoplaytv (audio español).
  - Busca otros ítems de Internet Archive cuando el título no está en el catálogo.
  - Ignora TMDB 333 para no duplicar *Una joya en el palacio*.
- `tv/` — addon **TV y Cine en Vivo** v1.2.0:
  - 153 canales de TV en vivo (Perú primero y luego internacionales en español)
    repartidos en 9 catálogos.
  - **Cine Mexicano Clásico**: 46 películas (Cantinflas, Pedro Infante,
    Jorge Negrete, cine de oro y clásicos de culto).
  - **Clásicos del Mundo**: 26 películas internacionales en español o VOSE.
  - Carátulas y sinopsis desde TMDB; video HTTP directo desde Internet Archive.

## Instalación en Nuvio

### Repositorio de plugins

1. Abre Nuvio → **Perfil** → **Configuración** → **Contenido y descubrimiento** → **Plugins**.
2. Pega la URL del manifiesto:

   ```text
   https://raw.githubusercontent.com/lludenarabanal-web/nuvio-doramas-clasicos/15861228c91d254f479a990a12e8f0229b9e452b/manifest.json
   ```

3. Toca **Instalar repositorio de complementos**.
4. Verifica que aparezcan los 2 proveedores: **Joya en el Palacio (Español)** y **Doramas Clásicos ES**.
5. En **Streams**, elige el proveedor **Doramas Clásicos ES**.

> La URL usa un commit fijo para que una actualización del repositorio no rompa
> la instalación. Este commit ya incluye los episodios 44 y 48 de *Una joya*.
> Los repositorios son **por perfil**: instala la misma URL en cada perfil
> (CoreAngh, DIANA, SISI). Oculta el teclado antes de pulsar **Instalar**.

### Addon TV y Cine en Vivo

1. **Perfil** → **Configuración** → **Contenido y descubrimiento** → **Complementos**.
2. Toca **Añadir complemento** y pega:

   ```text
   https://raw.githubusercontent.com/lludenarabanal-web/nuvio-doramas-clasicos/tv-peru-v1/tv/manifest.json
   ```

3. Toca **Instalar complemento**.
4. En **Inicio**, activa las filas **TV Perú en Vivo**, **Cine Mexicano Clásico**
   y **Clásicos del Mundo** (o las que quieras conservar).

## Fuente

- Internet Archive: <https://archive.org/details/videoplaytv-una-joya-en-el-palacio->
  - Copia 640x480, audio AAC español, sin subtítulos incrustados.
  - Los episodios 37 y 38 no existen en esa copia; el 44 y el 48 sí están disponibles.
- Cine clásico: ítems públicos de Internet Archive enlazados desde el addon
  `tv/`, con metadatos de TMDB.

## Notas

- Solo HTTP directo. No se usa TorBox, Real-Debrid ni P2P.
- La calidad depende del archivo original (240p–1080p en los clásicos).
- El proveedor general usa la API de TMDB para identificar el título y busca en Internet Archive.
- No se instala ningún addon +18/hentai en los perfiles.

## Créditos

- Contenido alojado por Internet Archive y el catálogo Videoplaytv.
- Metadatos y carátulas de TMDB.
- Plugins escritos para el formato de proveedores de Nuvio.
