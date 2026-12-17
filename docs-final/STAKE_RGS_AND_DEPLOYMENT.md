# Integración Stake Engine RGS y Guía de Despliegue (`v2.7 Final`)

## 1. Paquetes Listos para Subida a Stake Engine Studio

| Destino en Stake Engine | Carpeta Directa (Publicación por Carpeta) | Archivo ZIP Alternativo | Contenido en Raíz |
| :--- | :--- | :--- | :--- |
| **Frontend / Interfaz de Usuario** | **`frontend-final/`** (`index.html` en raíz, `?v=27`, 9/9 Engine Support + 7/7 viewports) | `packages-final/stake_engine_web_final.zip` (`2.48 MB`) | `index.html`, `favicon.svg`, `fonts/` (2 WOFF2), `assets/` (24 WebP + 2 CSS + 2 JS) |
| **Math / Tablas RGS** | **`math-final/`** (`index.json` en raíz, **19 modos**, 39 archivos estrictos) | `packages-final/stake_engine_math_final.zip` (`5.72 MB`) | `index.json`, 19× `lookUpTable_<mode>_0.csv`, 19× `books_<mode>.jsonl.zst` |
| **Game Thumbnail & Cover Art** | **`Brand/`** (fondo brillante de alto contraste para lobby Stake) | — | `Stake_Tile_3x4.png` (`816×1092`), `Stake_Cover_16x9.png` (`1280×720`), `Stake_Editor_Bright_Background.png`, `Stake_Editor_Foreground_Ship.png` |

---

## 2. Contrato de Parámetros de Lanzamiento (URL Query)

| Parámetro | Ejemplo | Descripción |
| :--- | :--- | :--- |
| `rgs_url` | `rgs.stake-engine.com` | Host RGS autorizado (sanitizado contra caracteres no válidos). Sin este parámetro arranca en modo Sandbox/Demo local. |
| `sessionID` | `sess_abc123` | Identificador de sesión del jugador enviado en cada POST al RGS. |
| `currency` | `USD`, `XOF`, `BTC`, `KWD`, `XSC`, `XGC` | Cualquiera de las **85 divisas oficiales de Stake Engine** (con símbolo, decimales y prefijo/sufijo exactos). |
| `social` | `true` \| `false` | Activa **Social Mode** (también auto-detectado por divisas `XGC`, `XSC`, `XEC`, `XRC`, `WRW`): fuerza idioma `en`, elimina `$` y reemplaza al 100% la terminología restringida en UI, Reglas, Bonos, Auto-Pilot, EARN, errores y Replays. |
| `lang` | `en` \| `es` | Idioma de la interfaz (en Social Mode siempre se fuerza `en`). Idiomas desconocidos hacen fallback seguro a `en`. |
| `replay` | `true` | Activa modo Replay limpio (`GET /bet/replay/{game}/{version}/{mode}/{event}`) sin llamadas `/wallet/*`, ocultando Saldo/Bono/Auto/EARN y soportando Popout S (`400×225`) + **`PLAY AGAIN`** ilimitado. |
| `game`, `version`, `mode`, `event`, `amount` | `mode=bonus_slot&event=42&amount=10000000` | Parámetros oficiales de Replay (`amount` en micro-unidades `1e-6`, precisión completa sin redondeo). |
| `device` | `desktop` \| `mobile` | Sugerencia de dispositivo del contenedor Stake. |

---

## 3. Endpoints RGS Consumidos

| Endpoint | Uso en el Juego | Modos Soportados |
| :--- | :--- | :--- |
| `POST /wallet/authenticate` | Inicialización de sesión, lectura de saldo real y configuración de apuestas (`minBet`, `maxBet`, `betLevels`, `defaultBetLevel`). | Todos (omitido en `replay=true`) |
| `POST /wallet/play` | Registro de apuesta enviando siempre la **apuesta base (`amount`)**; Stake RGS aplica `amount × mode.cost`. | `base` (`1×`), `base_shield` (`1.25×`), `super_descent` (`2×`), `bonus_wheel` (`20×`), `bonus_slot` (`50×`), **`earn_1_5x` … `earn_10000x`** (`1×` binarios) |
| `POST /wallet/end-round` | Cierre y liquidación final de ronda en servidor + reconciliación autoritativa de saldo. | Todos los 19 modos (omitido en pérdidas `0×`) |
| `POST /wallet/balance` | Sincronización de saldo autoritativo con servidor. | Todos |
| `GET /bet/replay/{game}/{version}/{mode}/{event}` | Carga determinista de eventos de Replay en todos los 19 modos, cualquier divisa y cualquier monto (incluidos sub-centavos y montos altos). | Todos los 19 modos |

---

## 4. Cabeceras HTTP Recomendadas en Producción (CDN / Edge)

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https:; frame-ancestors 'self' https://*.stake.com https://*.stake-engine.com;
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Cache-Control: public, max-age=31536000, immutable   # Para assets con query/hash ?v=27
```
- Habilitar **Brotli (`br`)** o **Gzip** en CDN: reduce `index-HRU1tOXc.js` (`1.28 MB`) a ~`315 KB` transferidos.

---

## 5. Checklist de Despliegue Pre-Producción (`v2.7.0-final`)

- [x] Todos los **19 modos** presentes en `index.json` con `96.0000%` RTP verificado (`190M` simulaciones) y Max Win individual listado en Reglas (`?`).
- [x] **85/85 divisas oficiales** de Stake Engine con formato exacto y precisión micro-unidad (`1e-6`) sin redondeo ni truncado en todo excepto Saldo.
- [x] **Confirmación obligatoria en 2 pasos** para Bonos VIP (`2×`/`20×`/`50×`), `AUTO PILOT` y secuencias `EARN`.
- [x] **Modo Social (`Stake.US`)** 100% limpio (`0` palabras restringidas, `0` `$`, idioma `en` forzado).
- [x] **Replay completo** (`base`, `base_shield`, `super_descent`, `bonus_wheel`, `bonus_slot`, `earn_*`), repetible con **`PLAY AGAIN`** y adaptado a **Popout S (`400×225`)**.
- [x] **Artwork oficial de fondo brillante** en `Brand/` (`3:4` Tile, `16:9` Cover Art y capas del Tile Editor).
- [x] **7/7 resoluciones oficiales** de Stake Engine Studio certificadas en Chrome WebGL (`totalFailures: 0`).
- [x] Validación de integridad ZIP (`testzip() == None`, 32 archivos en `stake_engine_web_final.zip`).
