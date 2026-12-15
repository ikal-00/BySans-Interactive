# Endless Descent — BySans Interactive (`v2.6 Final Release`)

Juego 3D de evasión orbital, multiplicadores progresivos, Piloto Automático táctico y modo minimalista **EARN** (*"HOW MUCH DO YOU WANT TO EARN"*), certificado para **Stake Engine RGS** (`96.0000% RTP` exacto, tope `10,000×`, **19 modos certificados**).

---

## Estructura Final de Entrega

| Carpeta / Paquete | Propósito | Estado |
| :--- | :--- | :---: |
| **`frontend-final/`** | Carpeta raíz pura para Stake Engine (*Publicar interfaz de usuario*): `index.html` en raíz + `favicon.svg` + `fonts/` + `assets/` (`32` archivos, `?v=26`, **7/7 resoluciones oficiales de Stake Engine Studio certificadas**, WebP 1:1 HiDPI, WCAG 2.2 AA, OWASP A03) | ✅ Lista para subir directo |
| **`math-final/`** | Carpeta raíz pura para Stake Engine Math (estrictamente 39 archivos, 0 extras): `index.json` en raíz + 19× `lookUpTable_*_0.csv` + 19× `books_*.jsonl.zst` (`190M` sims, **`96.0000%` RTP**) | ✅ Lista para subir directo |
| **`packages-final/`** | Paquetes ZIP verificados (`stake_engine_web_final.zip` `2.47 MB`, `stake_engine_math_final.zip` `5.72 MB`) + fuentes legibles (`src_v2/`, `generate_math_v2.py`) | ✅ Empaquetado final |
| **`docs-final/`** | Documentación técnica completa: arquitectura frontend, especificación matemática, integración Stake RGS/despliegue y reporte QA de cero defectos | ✅ Completa |

---

## Modos de Juego Certificados (`96.00% RTP`)

1. **`base` (`1.0×`) y `base_shield` (`1.25×`)** — Descenso 3D de 15 niveles y 5 carriles con `1–4` minas configurables, Escudo Cuántico (`+25%`), Cajas Doradas, Nave Alienígena, **Astro-Cat** (9 Vidas al `85%` + Purr Boost `×1.8`) y **Caja Pandora** (6 efectos cuánticos incluyendo **Titan Shield `95%`** y **Radar X-Ray**).
2. **`super_descent` (`2.0×`)** — Modo VIP con Escudo y Boost integrados (`54.00%` hit rate).
3. **`bonus_wheel` (`20.0×`)** — Ruleta Cósmica VIP con `0.00%` wipeout (piso garantizado `5.00×`, `+1 SPIN`, escalada a Slot y Jackpot hasta `10,000×`).
4. **`bonus_slot` (`50.0×`)** — Bóveda Slot Arcade `1×3` VIP (`0.00%` dead bonus, 5 giros con Combo `×2/×3` y Rescate Garantizado de Mr. Dollar).
5. **`earn_1_5x` … `earn_10000x` (`1.0×`, 14 modos binarios exactos)** — Modo **"HOW MUCH DO YOU WANT TO EARN"** estilo Limbo/Shuffle: cada objetivo paga estrictamente `0×` o el multiplicador exacto `M×` a `96.0000%` RTP en **Stake RGS Live** (`/wallet/play`) y continuo en **Sandbox/Demo**.

---

## Arranque Local Rápido

```bash
python3 -m http.server 8080 --directory frontend-final
# Abrir http://localhost:8080/
```

Ver documentación detallada en `docs-final/`:
- `docs-final/MATH_SPECIFICATION.md`
- `docs-final/ARCHITECTURE_AND_FRONTEND.md`
- `docs-final/STAKE_RGS_AND_DEPLOYMENT.md`
- `docs-final/QA_CERTIFICATION_REPORT.md`
