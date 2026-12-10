# Guía de instalación y réplica de la configuración

Esta guía deja Nuvio igual que en el Redmi Note 14: anime japonés subtitulado,
películas/series/doramas/kdramas en español latino (u original subtitulado) y
doramas clásicos desde Internet Archive. **Solo HTTP directo: sin torrent, sin
P2P y sin debrid.**

## 1. Requisitos

- Nuvio 1.0.0 (versionCode 157) o superior.
- Cuenta cloud de Nuvio iniciada (la cuenta guarda addons, repos, tema y ajustes).
- Idioma del dispositivo en español (`es-US` o `es-MX`).
- No usar "Cerrar sesión": borra addons, proveedores y ajustes locales.

## 2. Complementos (addons)

Instalar en **Perfil → Configuración → Contenido y descubrimiento → Complementos**:

| Complemento | URL |
|---|---|
| Nuvio Catalog Addon | viene instalado |
| Cinemeta 3.0.14 | `https://v3-cinemeta.strem.io/manifest.json` |
| OpenSubtitles v3 | `https://opensubtitles-v3.strem.io/manifest.json` |
| SubSense 2.4.3 (es + en) | `https://subsense.nepiraw.com/9mlra24a-%7B%22languages%22%3A%5B%22es%22%2C%22en%22%5D%7D/manifest.json` |
| TV y Cine en Vivo 1.2.0 | `https://raw.githubusercontent.com/lludenarabanal-web/nuvio-doramas-clasicos/tv-peru-v1/tv/manifest.json` |

Resultado: **5 complementos, 46 catálogos**.

> No instalar HentaiStream ni ningún addon +18. Los perfiles deben quedar sin
> contenido para adultos; el addon publico anterior no se reinstala.

## 3. Repositorios de proveedores (plugins)

En **Perfil → Configuración → Contenido y descubrimiento → Plugins**:

| Repositorio | URL |
|---|---|
| Nuvio Latam+ 2.2.30 | `https://raw.githubusercontent.com/tico%6cibre/Nuvio/%6dain/manifest.json` |
| Donghua Extensions 1.1.0 | `https://raw.githubusercontent.com/robertozv80/nuvio-donghua/47488915ecdab3fc29464f0086c5d57756bfa30f/manifest.json` |
| Doramas Clásicos ES 1.2.0 | `https://raw.githubusercontent.com/lludenarabanal-web/nuvio-doramas-clasicos/15861228c91d254f479a990a12e8f0229b9e452b/manifest.json` |

- Activar **Habilitar proveedores de complementos a nivel mundial**.
- Activar **Proveedores de complementos de grupo por repositorio**.
- Resultado: **3 repositorios, 46 proveedores**.

> Los repositorios son **por perfil**: la misma URL debe instalarse en CoreAngh,
> DIANA y SISI. Actualizar o reinstalar en un perfil **no** actualiza los demás.
> Antes de tocar **Instalar repositorio de complementos**, oculta el teclado
> (botón Atrás); si Gboard sigue visible, el toque escribe dígitos en la URL.

> La URL de Nuvio Latam+ va codificada (`%6c` = `l`, `%6d` = `m`) para que
> Gboard no cambie "ticolibre/main" al escribirla.

## 4. Proveedores

Los interruptores ON/OFF de proveedores son **por perfil** y no se sincronizan
con la cuenta. En este dispositivo:

- **CoreAngh y SISI**: todo activado salvo **AnimeD23**, **AnimeJL** y
  **DoramasFlix**. **PelisSeriesHoy** aparece deshabilitado por el repositorio.
- **DIANA**: conserva un subconjunto curado. Están apagados **AnimeD23**,
  **AnimeJL**, **7Movies**, **AllCalidad**, **AresHD**, **CineHax**,
  **CineHax+**, **CineHDPlus**, **DeepFlix** y varios proveedores de Donghua;
  están activados **DoramasFlix**, **Cuevana**, **DeTodoPeliculas**,
  **Embed69**, **HDFull**, **AnimeAV1**, **CineCalidad** y varios Donghua.
  **No cambiar ese subconjunto.**

Para un dispositivo nuevo, un punto de partida estable es activar todos salvo
AnimeD23, AnimeJL y DoramasFlix. Los 11 proveedores de Donghua Extensions y los
2 de Doramas Clásicos ES deben quedar activos.

## 5. TMDB

En **Perfil → Configuración → Integraciones → Enriquecimiento TMDB**:

- **Activar enriquecimiento TMDB**: ON.
- **Clave de API personal**: `439c478a771f35c05022f9feabcca01c`.
- **Idioma preferido**: `es-mx`.
- **Módulos**: todos ON menos **Episodios** (OFF).
  - Tráilers, Arte, Información básica, Detalles, Créditos,
    Productoras, Cadenas, Temporadas: ON.

MDBList queda OFF si no hay cuenta/clave API.

## 6. Audio

En **Perfil → Configuración → Reproducción → Audio**:

- Idioma de audio preferido: **Japonés**.
- Idioma de audio secundario: **Español (Latinoamérica)**.
- Remember Audio Delay per Device: **ON**.
- Downmix: **OFF**.

Así el anime usa japonés cuando el proveedor lo trae y las películas/series
caen a español latino si no hay japonés.

## 7. Subtítulos

En **Perfil → Configuración → Reproducción → Subtítulos**:

- Idioma preferido: **Español**; secundario: **Inglés**.
- Sincronizar subtítulos automáticamente: **ON**.
- Búsqueda de sincronización automática exhaustiva: **ON**.
- Tolerancia de sincronización: **100 ms**.
- Ocultar subtítulos SDH: **OFF**.
- Usar subtítulos forzados: **ON**.
- Mostrar solo idiomas preferidos: **ON**.
- Estilo: predeterminada, **18sp**, negrita OFF, texto blanco 100 %,
  fondo negro 0 %, esquinas 0, contorno ON, sombra OFF, desplazamiento 20.
- Activar libass: **ON**; modo ASS: **Superposición**; resolución: **1:1**.

## 8. Vídeo

En **Perfil → Configuración → Reproducción → Vídeo**:

- Renderizador libmpv: **GPU next**.
- Decodificación de hardware libmpv: **ON**.
- Compatibilidad YUV420P: **OFF**.
- Prioridad del decodificador: **Preferir dispositivo**.
- Mapear DV7 a HEVC: **OFF**.
- Reproducción tunneled: **OFF**.

## 9. Reproductor y fuentes

En **Perfil → Configuración → Reproducción**:

- Reproductor: **Interno**; motor: **Auto**; cambio automático si falla: **ON**.
- Selección de fuentes: **Manual**; tiempo de espera: **3s**.
- Reutilizar último enlace: **ON**, caché **1 día**.
- Ámbito: **Todas las fuentes**, **Todos los complementos**, **Todos los plugins**.
- A continuación: autoplay **ON**, fallback **ON**, preferir grupo **ON**,
  reutilizar grupo **ON**, precargar **ON**, umbral **99 %**.
- Interfaz: diseño clásico **OFF**; overlays de carga/estado/pausa/avisos **ON**;
  gestos **ON**; mantener para acelerar **2x**; capítulos **OFF**; título de capítulo **ON**.
- Saltar segmentos: botón **ON**; omisión automática **Ninguna**;
  AnimeSkip **OFF**; envío de intro **OFF**.
- Búfer: memoria nativa de ExoPlayer **ON**; búferes personalizados **OFF**;
  caché de disco VOD **OFF**.
- Transmisión P2P: **OFF**.

## 10. Apariencia

En **Perfil → Configuración → Apariencia**:

- Tema: **Blanco**.
- Negro AMOLED: **ON**.
- Icono de la app: **Grafito**.
- Idioma de la app: **Idioma del dispositivo** (español).

## 11. Perfiles

- **CoreAngh**: perfil 1 (no se puede borrar), avatar Silas.
- **DIANA**: perfil 2, avatar Iris.
- **SISI**: perfil 4, avatar Elle, creado con **Usar addons principales: OFF**
  para que tenga su propia lista de 5 addons.

CoreAngh y DIANA comparten los addons principales (5 complementos, 46
catálogos). SISI tiene su propia lista, también con 5 complementos y 46
catálogos. Los tres perfiles usan la misma configuración de reproductor, audio,
subtítulos, vídeo, TMDB y apariencia. Los interruptores ON/OFF de proveedores
no se sincronizan entre perfiles: hay que dejarlos como en el paso 4.

## 12. Pruebas recomendadas

1. **Una joya en el palacio** (TMDB 333) T1 E1:
   - Debe aparecer el proveedor **Doramas Clásicos ES** con el stream
     "Una joya en el palacio (Español)" 480p.
   - Audio español, sin subtítulos en inglés incrustados.
   - Faltan solo los episodios 37 y 38; el 44 y el 48 ya están disponibles.
2. **Escalera al Cielo** T1 E1:
   - Debe aparecer **Doramas Clásicos ES** con el stream 360p.
3. Un anime (p. ej. Jujutsu Kaisen) para confirmar audio japonés y subtítulos español.
4. **Cine Mexicano Clásico** → *Ahí está el detalle* (1940):
   - Debe abrir la ficha con póster y sinopsis de TMDB.
   - Reproducir desde **Internet Archive**, 480p, audio español, HTTP directo.
5. Repetir la reproducción de una película en cada perfil y reiniciar Nuvio:
   las filas **Cine Mexicano Clásico** y **Clásicos del Mundo** deben seguir
   visibles y la película debe seguir reproduciendo.

## 13. Limitaciones conocidas

- La copia de Internet Archive de *Una joya en el palacio* no tiene los
  episodios 37 y 38. El 44 y el 48 sí existen y quedaron habilitados.
- *Otoño en mi corazón* (TMDB 14807) no tiene fuente en español localizada.
- Filemoon no se puede resolver (SPA React "Byse Frontend"); DoramaYT solo
  entrega enlaces Pixeldrain.
- MDBList no tiene cuenta ni clave API; solo se conserva el interruptor.
- La automatización de la interfaz por ADB/Shizuku es inestable; algunos taps
  cerca del borde inferior pueden cerrar pantallas.

## 14. Créditos y fuentes

- Internet Archive / catálogo Videoplaytv (audio español y cine clásico).
- TMDB (carátulas y sinopsis de las películas).
- Repositorios de la comunidad: Nuvio Latam+, Donghua Extensions, SubSense,
  Cinemeta y OpenSubtitles.
- Configuración armada para el Redmi Note 14 y replicable en otro dispositivo.
