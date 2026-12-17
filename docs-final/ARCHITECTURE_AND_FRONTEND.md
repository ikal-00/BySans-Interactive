# Arquitectura Frontend, Cumplimiento Stake Engine y 7 Resoluciones — Endless Descent (`v2.7 Final`)

## 1. Arquitectura de Archivos (`frontend-final/`)

La carpeta raíz de producción (`frontend-final/`) contiene exactamente **32 archivos activos** con `index.html` directamente en su raíz (`2.48 MB` en `packages-final/stake_engine_web_final.zip` nivel 9, **0 archivos huérfanos**):

- `index.html` — Punto de entrada (`?v=27`) con `preload` de `Orbitron-Bold.woff2`, metadatos PWA/móvil y viewport conforme a WCAG 2.2 AA (zoom permitido).
- `favicon.svg` — Vector optimizado (`2.5 KB`, 2 filtros compartidos).
- `fonts/` — `Orbitron-Bold.woff2` (`10.7 KB`) y `ShareTechMono-Regular.woff2` (`6.6 KB`), subseteados con cobertura Latin + Español + moneda/matemáticas.
- `assets/index-HRU1tOXc.js` — Motor principal Three.js + GSAP + Gestor RGS (`V`, con las **85 divisas oficiales**, precisión completa micro-unidad `1e-6` y Replay multi-modo) + Audio Synthwave (`H`) + Modal de Reglas visuales (`zy`, 12 tarjetas con assets reales, tabla de 19 modos y disclaimer oficial Engine) + Modal global de confirmación en 2 pasos (`window.__edConfirmAction`) + Diccionario Social Mode (`My`) independiente y libre de palabras restringidas.
- `assets/index-DO8PSX90.css` — Estilos base con 100% media queries estándar (`min-width`/`max-width`/`max-height`, compatible con Safari/iOS < 16.4), `:focus-visible` y `prefers-reduced-motion`.
- `assets/v2-enhancements.js` + `assets/v2-enhancements.css` — Capa v2 minificada (fuentes legibles preservadas en `packages-final/src_v2/`):
  - **Piloto Automático Avanzado (`AUTO PILOT`)**: Panel táctico derecho + cajón de configuración avanzada con confirmación en 2 pasos antes de iniciar y terminología 100% compatible con Social Mode.
  - **Modo `EARN` (*"HOW MUCH DO YOU WANT TO EARN"*)**: Botón orbital inferior derecho emparejado 1:1 con `VIP BONUS`, ventana flotante arrastrable/redimensionable estilo Shuffle, canvas vectorial HiDPI de vista cenital con 5 rutas suavizadas, confirmación en 2 pasos en secuencias multi-intento, soporte sub-centavo (`1e-6`), modo Replay (`window.__edReplayEarn`) y soporte dual **Live RGS (`/wallet/play` `earn_*`) + Sandbox/Demo**.
  - **Motor de Audio ASMR + Clics Universales**: `AudioContext` único compartido (`controls.audio.ctx`) con filtro paso-bajo `5800 Hz` + `DynamicsCompressorNode`, *Sanctuary Ducking* automático del BGM (`0.14 → 0.005`) mientras `EARN` está abierto y clics táctiles deduplicados.
- `assets/*.webp` (24 texturas) — Resolución original 1:1 Retina/HiDPI (`2.08 MB` totales, `-82.1%` vs PNG), con carga diferida (`requestIdleCallback`) para texturas secundarias.

---

## 2. Certificación en las 7 Resoluciones Oficiales de Stake Engine Studio (`?v=27`)

El motor 3D WebGL (`setupDPI` + `updateOrbitalTacticalCamera`) y la arquitectura CSS/JS responsiva están calibrados y verificados automáticamente en Chrome real + WebGL (**7/7 PASS, `0` solapamientos, `0` recortes en HUD, modales, inputs de divisas de alta denominación como `GC 10000` y Replay Popout S**):

1. **`Escritorio (1200×675)`** — Top Gantry `88px`, orbes `88×88px`, dock inferior de 4 columnas en una fila (`107.6px`) y `26.5%` de margen lateral 3D simétrico.
2. **`Portátil (1024×576)`** — Top Gantry `72px`, orbes `72×72px`, dock compacto (`93.6px`), modal `EARN` en 2 columnas sin recortes y `26.5%` de margen 3D.
3. **`Ventana emergente S (400×225)`** — Micro-HUD PiP dedicado (`24px` top bar, dock de `32px`, orbes `34×34px`, mini-pod `AUTO` de `76px`, dock Replay ultra-compacto con telemetría completa y botón `PLAY REPLAY` / `PLAY AGAIN`, y cámara 3D con `23.1%` de margen lateral).
4. **`Ventana emergente L (800×450)`** — Top bar `38px`, orbes `54×54px`, dock de una sola fila (`46px`), modales y Replay perfectamente encuadrados y `26.5%` de margen 3D.
5. **`Móvil L (425×812)`** — Orbes `56×56px` con holgura limpia bajo el header y sobre el dock táctil, 5 carriles 3D con `19.8%` de margen lateral.
6. **`Móvil M (375×667)`** — Misma jerarquía táctil sin colisiones (`56×56px` orbes, `90px` `AUTO` pod) y `18.5%` de margen lateral 3D.
7. **`Móvil S (320×568)`** — Orbes `50×50px`, consola superior `236×48px`, dock compacto `188.6px` y `18.5%` de margen lateral 3D.

---

## 3. Seguridad (OWASP) y Accesibilidad (WCAG 2.2 AA)

- **OWASP A03 (XSS / Inyección)**: Sanitización estricta de `?currency=` (`^[A-Z0-9]{1,8}$`) y `?rgs_url=`, escape HTML en `clientSeed`, `showToast`, `rgs-error-desc`, `showPandoraEnglishToast` y modal de confirmación `#ed-confirm-overlay`.
- **WCAG 2.2 AA**: Contraste ≥ `4.5:1`, anillos `:focus-visible`, `prefers-reduced-motion`, `<label for>`, `aria-modal`, `aria-live="polite"`, `aria-pressed`, sincronización dinámica de `<html lang>` (`en`/`es`) y retorno de foco al cerrar diálogos.
