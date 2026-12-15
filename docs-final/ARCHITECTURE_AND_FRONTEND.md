# Arquitectura Frontend, Audio y Adaptación a las 7 Resoluciones Stake Engine — Endless Descent (`v2.6 Final`)

## 1. Arquitectura de Archivos (`frontend-final/`)

La carpeta raíz de producción (`frontend-final/`) contiene exactamente **32 archivos activos** con `index.html` directamente en su raíz (`3.50 MB` descomprimidos · `2.47 MB` en `packages-final/stake_engine_web_final.zip` nivel 9, **0 archivos huérfanos**):

- `index.html` — Punto de entrada con `preload` de `Orbitron-Bold.woff2`, metadatos PWA/móvil y viewport conforme a WCAG 2.2 AA (zoom permitido).
- `favicon.svg` — Vector optimizado (`2.5 KB`, 2 filtros compartidos).
- `fonts/` — `Orbitron-Bold.woff2` (`10.7 KB`) y `ShareTechMono-Regular.woff2` (`6.6 KB`), subseteados con cobertura completa Latin + Español (`áéíóúñÁÉÍÓÚÑüÜ¿¡`) + moneda/matemáticas.
- `assets/index-HRU1tOXc.js` — Motor principal Three.js + GSAP + Gestor RGS (`V`) + Audio Synthwave (`H`) + Reglas del Juego + Escenas 3D (Nave, Cajas, Ruleta, Slot, Cofre 3D).
- `assets/index-DO8PSX90.css` — Estilos base con 100% media queries estándar (`min-width`/`max-width`/`max-height`, compatible con Safari/iOS < 16.4), `:focus-visible` y `prefers-reduced-motion`.
- `assets/v2-enhancements.js` + `assets/v2-enhancements.css` — Capa v2 minificada (fuentes legibles preservadas en `packages-final/src_v2/`):
  - **Piloto Automático Avanzado (`AUTO PILOT`)**: Panel táctico derecho + cajón de configuración avanzada (velocidades `NORMAL`/`TURBO`/`QUANTUM`, estrategias `CAZADOR`/`SEGURO`/`AGRESIVO`/`AZAR`/`CARRIL FIJO`, límite de rondas, slider de filas con multiplicador exacto por minas `1–4`, Stop-Profit/Stop-Loss, pausa en bonus, auto-escudo, semilla Provably Fair).
  - **Modo `EARN` (*"HOW MUCH DO YOU WANT TO EARN"*)**: Botón orbital inferior derecho (emparejado 1:1 en tamaño con `VIP BONUS`), ventana flotante arrastrable/redimensionable estilo Shuffle, canvas vectorial HiDPI de vista cenital con 5 rutas suavizadas y flecha estilo Google Maps, ritmos `CALM`/`FLOW`, soporte dual **Live RGS (`/wallet/play` `mode: 'earn'`) + Sandbox/Demo**.
  - **Motor de Audio ASMR + Clics Universales**: `AudioContext` único compartido (`controls.audio.ctx`) con filtro paso-bajo `5800 Hz` + `DynamicsCompressorNode`, *Sanctuary Ducking* automático del BGM (`0.14 → 0.005`) mientras `EARN` está abierto, gotas pentatónicas ascendentes de 16 pasos durante cada recorrido, cascada `Cmaj9` en victoria y clics táctiles deduplicados en toda la web.
- `assets/*.webp` (24 texturas) — Resolución original 1:1 Retina/HiDPI (`2.08 MB` totales, `-82.1%` vs PNG), con carga diferida (`requestIdleCallback`) para las 5 texturas secundarias/de bonus (`astronaut_*`, `shield_hex_pattern`, `caja_gato_v7`).

---

## 2. Certificación en las 7 Resoluciones Oficiales de Stake Engine Studio (`?v=26`)

El motor 3D WebGL (`setupDPI` + `updateOrbitalTacticalCamera`, mínimo `200×140` y encuadre compacto para `height <= 300`) y la arquitectura CSS/JS responsiva (`v2-enhancements.css` / `v2-enhancements.js`) están calibrados y verificados automáticamente en Chrome real + WebGL (**7/7 PASS, `0` solapamientos, `0` recortes en HUD y en los 4 modales**):

1. **`Escritorio (1200×675)`** — Top Gantry `88px`, orbes `VIP BONUS`/`EARN` emparejados `88×88px`, dock inferior de 4 columnas en una fila (`107.6px`) y `26.5%` de margen lateral 3D simétrico.
2. **`Portátil (1024×576)`** — Top Gantry `72px`, orbes `72×72px`, dock compacto de una sola fila (`93.6px`, sin desborde vertical), modal `EARN` en 2 columnas sin recortes y `26.5%` de margen 3D.
3. **`Ventana emergente S (400×225)`** — Micro-HUD PiP dedicado (`24px` top bar, dock de `32px` en una sola fila de 4 columnas, orbes `34×34px`, mini-pod `AUTO` de `76px`, cámara 3D `FOV 50°` con `23.1%` de margen lateral y micro-modales completos sin scroll ni desborde).
4. **`Ventana emergente L (800×450)`** — Top bar `38px`, orbes `54×54px`, dock de una sola fila (`46px`), modales `EARN` y `VIP BONUS` de 2/3 columnas perfectamente encuadrados y `26.5%` de margen 3D.
5. **`Móvil L (425×812)`** — Orbes `56×56px` con holgura limpia bajo el header (`120px`) y sobre el dock táctil (`bottom: 218px`), 5 carriles 3D con `19.8%` de margen lateral.
6. **`Móvil M (375×667)`** — Misma jerarquía táctil sin colisiones (`56×56px` orbes, `90px` `AUTO` pod) y `18.5%` de margen lateral 3D.
7. **`Móvil S (320×568)`** — Orbes `50×50px`, consola superior `236×48px`, dock compacto `188.6px` y `18.5%` de margen lateral 3D sin recortar ninguna caja.
- **Retina HiDPI calibrado**: `pixelRatio` dinámico (`1.75×` en móvil OLED para nitidez sin estrangulamiento térmico, `2.0×` en escritorio Retina).
- **Ergonomía iOS/Android**: `font-size: 16px` en todos los `<input>` móviles verticales (cero auto-zoom en Safari iOS), `touch-action: manipulation` en botones, `touch-action: pan-y` + `overscroll-behavior: contain` en modales, y bucle idle a `30 FPS` con pausa en `document.hidden` / `prefers-reduced-motion`.

---

## 3. Seguridad (OWASP) y Accesibilidad (WCAG 2.2 AA)

- **OWASP A03 (XSS / Inyección)**: Sanitización estricta de `?currency=` (`^[A-Z0-9]{1,8}$`) y `?rgs_url=`, escape HTML en `clientSeed`, `showToast`, `rgs-error-desc` y `showPandoraEnglishToast`.
- **WCAG 2.2 AA**: 100% de textos con contraste ≥ `4.5:1` (tokens escalados hasta `7.53:1` AAA), anillos `:focus-visible`, `prefers-reduced-motion`, `<label for>`, `aria-modal`, `aria-live="polite"`, `aria-pressed`, sincronización dinámica de `<html lang>` (`es`/`en`) y retorno de foco al cerrar diálogos.
