# La Docta: Zona Liberada

RPG de acción en 3D ambientado en una Córdoba capital nocturna. Corre en el navegador, sin compilar nada.

## Probarlo

```bash
python3 -m http.server 8000
```

Abrir http://localhost:8000. Así funciona para un jugador. Three.js 0.160.0 y el cliente de Supabase están en `vendor/`. Las fuentes se cargan de internet.

## Archivos

| Archivo | Qué tiene |
|---|---|
| `data.js` | Zonas, clases, enemigos, objetos, recetas, misiones, bares y personajes. Todo el balance |
| `world.js` | La ciudad: manzanas, casas, bares, puertas, choques y mapa |
| `actors.js` | Personajes, gestos y escena de subida de nivel |
| `raid.js` | Las cinco raids, piso por piso |
| `cars.js` | Los tres autos clásicos del lote de Don Cacho y el tuyo estacionado |
| `radio.js` | Parlante con YouTube: usa el reproductor oficial, siempre a la vista |
| `net.js` | Jugadores conectados, banda, duelos y convidar |
| `game.js` | Combate, movimiento, botín, borrachera y cámara |
| `ui.js` | Ventanas y controles |
| `fx.js` | Sombras, brillo, profundidad y lluvia, según la calidad |
| `audio.js` | Música y efectos generados en vivo |

## Cómo agregar cosas

- **Barrio:** ampliar `MAP`, sumar la zona en `ZONES` y su lugar en `zoneAt`.
- **Bar:** una línea en `BARS`.
- **Raid:** una entrada en `RAIDS`, su conjunto en `SETS` y un personaje con `id:'raid'` y su `rk` en `NPCS`. Un piso puede pedir dos botones a la vez (`sw`) o llevar la garrafa a la bomba (`carry`); los dos tienen versión solo.
- **Grupo de barrio:** una entrada en `MOBS`, su ropa en `bandLook` y su nombre en la lista `mobs` de la zona.

## Jugadores conectados

`live.js` conecta por Supabase Realtime, con el mismo proyecto de Taller Airlines y el canal `la-docta`. Le da a `net.js` las funciones `onPeers`, `onConnection` y `presence`. Dentro de Claude se usa el room de Claude en su lugar.

El plan gratis admite 100 mensajes por segundo, contando cada copia. Por eso, con más gente cada jugador manda más espaciado. Para apagarlo, poner `on:false` en `live.js`.

Hoy cada navegador calcula su propio daño, experiencia y botín. Sirve entre amigos, no para un juego abierto.
