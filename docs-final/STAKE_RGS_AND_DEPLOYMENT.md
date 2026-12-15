# Integración Stake Engine RGS y Guía de Despliegue (`v2.6 Final`)

## 1. Paquetes Listos para Subida a Stake Engine

| Destino en Stake Engine | Carpeta Directa (Publicación por Carpeta) | Archivo ZIP Alternativo | Contenido en Raíz |
| :--- | :--- | :--- | :--- |
| **Frontend / Interfaz de Usuario** | **`frontend-final/`** (`index.html` en raíz, `?v=26`, 7/7 viewports Stake Engine) | `packages-final/stake_engine_web_final.zip` (`2.47 MB`) | `index.html`, `favicon.svg`, `fonts/` (2 WOFF2), `assets/` (24 WebP + 2 CSS + 2 JS) |
| **Math / Tablas RGS** | **`math-final/`** (`index.json` en raíz, **19 modos**, 39 archivos estrictos) | `packages-final/stake_engine_math_final.zip` (`5.72 MB`) | `index.json`, 19× `lookUpTable_<mode>_0.csv`, 19× `books_<mode>.jsonl.zst` |

---

## 2. Contrato de Parámetros de Lanzamiento (URL Query)

| Parámetro | Ejemplo | Descripción |
| :--- | :--- | :--- |
| `rgs_url` | `rgs.stake-engine.com` | Host RGS autorizado (sanitizado contra caracteres no válidos). Sin este parámetro arranca en modo Sandbox/Demo local. |
| `sessionID` | `sess_abc123` | Identificador de sesión del jugador enviado en cada POST al RGS. |
| `currency` | `USD`, `EUR`, `BTC`, `SC` | Código de divisa (sanitizado `^[A-Z0-9]{1,8}$`). Usado en UI base, Auto-Pilot y EARN. |
| `lang` | `es` \| `en` | Idioma completo de toda la interfaz (incluyendo `<html lang>`, Reglas, Auto-Pilot y EARN). |
| `replay` | `true` | Activa modo Replay limpio ocultando controles de juego rápido y EARN. |
| `device` | `desktop` \| `mobile` | Sugerencia de dispositivo del contenedor Stake. |

---

## 3. Endpoints RGS Consumidos

| Endpoint | Uso en el Juego | Modos Soportados |
| :--- | :--- | :--- |
| `POST /wallet/authenticate` | Inicialización de sesión, lectura de saldo real y configuración de apuestas (`minBet`, `maxBet`, `betLevels`). | Todos |
| `POST /wallet/play` | Registro de apuesta enviando siempre la **apuesta base (`amount`)**; Stake RGS aplica `amount × mode.cost`. | `base` (`1×`), `base_shield` (`1.25×`), `super_descent` (`2×`), `bonus_wheel` (`20×`), `bonus_slot` (`50×`), **`earn_1_5x` … `earn_10000x`** (`1×` binarios) |
| `POST /wallet/end-round` | Cierre y liquidación final de ronda en servidor + reconciliación autoritativa de saldo. | Todos los 19 modos |
| `POST /wallet/balance` | Sincronización de saldo autoritativo con servidor. | Todos |

---

## 4. Cabeceras HTTP Recomendadas en Producción (CDN / Edge)

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https:; frame-ancestors 'self' https://*.stake.com https://*.stake-engine.com;
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Cache-Control: public, max-age=31536000, immutable   # Para assets con query/hash ?v=26
```
- Habilitar **Brotli (`br`)** o **Gzip** en CDN: reduce `index-HRU1tOXc.js` (`1.26 MB`) a ~`310 KB` transferidos.

---

## 5. Checklist de Despliegue Pre-Producción

- [x] Todos los **19 modos** presentes en `index.json` (`base`, `base_shield`, `super_descent`, `bonus_wheel`, `bonus_slot` + 14 modos binarios `earn_1_5x`…`earn_10000x`) con `96.0000%` RTP verificado (`190M` simulaciones).
- [x] Certificación visual y geométrica 7/7 en las resoluciones oficiales de Stake Engine Studio (`1200×675`, `1024×576`, `400×225`, `800×450`, `425×812`, `375×667`, `320×568`).
- [x] `books_*.jsonl.zst` válidos con cabecera `content-size` Zstandard y correspondencia 1:1 contra `lookUpTable_*_0.csv`.
- [x] `stake_engine_web_final.zip` libre de archivos `.DS_Store`, referencias muertas (`*_reference.*`), PNGs sin comprimir o fuentes Devanagari muertas.
- [x] Reglas del juego (`?`) actualizadas en `ES` y `EN` incluyendo `EARN` y `Auto-Pilot Avanzado`.
- [x] Validación de integridad ZIP (`testzip() == None`) y pruebas E2E/QA en verde.
