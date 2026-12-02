# Doramas Clásicos ES — repositorio para Nuvio

Repositorio de plugins (scrapers) para **Nuvio** con doramas clásicos en español,
servidos por **HTTP directo** desde Internet Archive. Sin torrent, sin P2P y sin debrid.

## Contenido

- `manifest.json` — manifiesto del repositorio (v1.2.0).
- `joya.js` — proveedor específico de *Una joya en el palacio* (TMDB 333).
  - 54 episodios; en la copia de Internet Archive faltan el 37, 38, 44 y 48.
  - Audio español, sin subtítulos en inglés incrustados.
- `clasicos.js` — proveedor general de doramas clásicos.
  - Prioriza el catálogo de Videoplaytv (audio español).
  - Busca otros ítems de Internet Archive cuando el título no está en el catálogo.
  - Ignora TMDB 333 para no duplicar *Una joya en el palacio*.

## Instalación en Nuvio

1. Abre Nuvio → **Perfil** → **Configuración** → **Contenido y descubrimiento** → **Plugins**.
2. Pega la URL del manifiesto:

   ```text
   https://raw.githubusercontent.com/lludenarabanal-web/nuvio-doramas-clasicos/d9a608bfaa518dd4890843e107a3f5f8d4f0b3fb/manifest.json
   ```

3. Toca **Instalar repositorio de complementos**.
4. Verifica que aparezcan los 2 proveedores: **Joya en el Palacio (Español)** y **Doramas Clásicos ES**.
5. En **Streams**, elige el proveedor **Doramas Clásicos ES**.

> Se recomienda usar la URL con un commit fijo (no `main`) para que una
> actualización del repositorio no rompa la instalación.

## Fuente

- Internet Archive: <https://archive.org/details/videoplaytv-una-joya-en-el-palacio->
- Copia 640x480, audio AAC español, sin subtítulos incrustados.
- Los episodios 37, 38, 44 y 48 no existen en esa copia.

## Notas

- Solo HTTP directo. No se usa TorBox, Real-Debrid ni P2P.
- La calidad depende del archivo original (360p/480p en la mayoría de los doramas clásicos).
- El proveedor general usa la API de TMDB para identificar el título y busca en Internet Archive.

## Créditos

- Contenido alojado por Internet Archive y el catálogo Videoplaytv.
- Plugins escritos para el formato de proveedores de Nuvio.
