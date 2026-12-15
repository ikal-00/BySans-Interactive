# Especificación Matemática Certificada — Endless Descent (`v2.5 Final`)

**Motor objetivo:** Stake Engine RGS  
**RTP Teórico y Verificado:** `96.0000%` en todos los **19 modos** (`190,000,000` simulaciones totales, dentro del límite de 20 modos de Stake Engine)  
**Multiplicador Máximo (Win Cap):** `10,000.00×` (`1,000,000` centavos de multiplicador)  
**Generador Determinístico Reproducible:** `packages-final/generate_math_v2.py` (semilla `20261213`)

---

## 1. Matriz de los 19 Modos RGS (`index.json`)

| Modo (`name`) | Costo (`cost`) | RTP Verificado | Libros Únicos | Simulaciones (`Σ weight`) | Hit Rate | Max Win |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`base`** | `1.0×` | **`96.0000%`** | `100,000` | `10,000,000` | `36.5000%` | `10,000×` |
| **`base_shield`** | `1.25×` | **`96.0000%`** | `100,000` | `10,000,000` | `45.0000%` | `10,000×` |
| **`super_descent`** | `2.0×` | **`96.0000%`** | `100,000` | `10,000,000` | `54.0000%` | `10,000×` |
| **`bonus_wheel`** | `20.0×` | **`96.0000%`** | `100,000` | `10,000,000` | `100.0000%` | `10,000×` |
| **`bonus_slot`** | `50.0×` | **`96.0000%`** | `100,000` | `10,000,000` | `100.0000%` | `10,000×` |
| **`earn_1_5x` … `earn_10000x`** *(14 modos binarios)* | `1.0×` | **`96.0000%`** | `1,000` c/u | `10,000,000` c/u | `0.96 / M` exacto (`64%` → `0.0096%`) | Exacto `M×` (`1.5×` – `10,000×`) |

> **Regla de Cobro en Stake Engine RGS:** `/wallet/play` recibe SIEMPRE la **apuesta base (`baseBet`)** y el servidor multiplica `baseBet × mode.cost` (`1.0×`, `1.25×`, `2.0×`, `20.0×`, `50.0×`). Cada modo `earn_<M>x` es estrictamente binario: paga `0×` o exactamente `M×` (`0` mini-premios).

---

## 2. Fórmulas Exactas por Modo

### 2.1 Descenso Base (`base` — 1 a 4 Minas sobre 5 Carriles)
Para $r \in \{1, \dots, 15\}$ filas superadas y $m \in \{1, 2, 3, 4\}$ minas por fila:

$$P(\text{sobrevivir fila}) = \frac{5 - m}{5}$$

$$M(r, m) = \min\!\left(10000,\; \frac{\left\lfloor 0.96 \cdot \left(\frac{5}{5 - m}\right)^r \cdot 10000 \right\rfloor}{10000}\right)$$

| Minas ($m$) | Carriles Seguros | Prob. por Fila | Multiplicador Fila 1 | Multiplicador Fila 3 | Perfil de Riesgo |
| :---: | :---: | :---: | :---: | :---: | :--- |
| `1` | `4 / 5` | `80.00%` | `1.20×` | `1.875×` (`~1.88×`) | Bajo Riesgo |
| `2` | `3 / 5` | `60.00%` | `1.60×` | `4.4444×` (`~4.44×`) | Equilibrado |
| `3` | `2 / 5` | `40.00%` | `2.40×` | `15.00×` | Alta Volatilidad |
| `4` | `1 / 5` | `20.00%` | `4.80×` | `120.00×` | Volatilidad Extrema |

### 2.2 Modificadores y Eventos Especiales (`base` y `super_descent`)
- **Escudo Cuántico (`+25%`)**: Absorbe 1 impacto de mina conservando `50%` del multiplicador acumulado (`shield_save`).
- **Astro-Cat**:
  - `cat_crate`: Otorga `+1 Vida Felina`.
  - `cat_9lives_save`: Al impactar una mina con Vida Felina activa, salva el vuelo reteniendo **`85%`** del multiplicador (`retainedFactor: 0.85`).
  - `cat_boost`: Si ya se posee Vida Felina, otorga **Purr Boost `×1.8`** (`boost: 1.8`).
- **Caja Pandora (6 resultados certificados)**:
  1. `XRAY_RADAR` — Ilumina minas en la siguiente fila (`xray_scan`).
  2. `MULT_SURGE` — Incremento instantáneo de multiplicador (`×2`–`×5`).
  3. `FREE_SHIELD` — Equipa Escudo Cuántico (`50%` retención).
  4. `TITAN_SHIELD` — Escudo Titán mejorado (`95%` retención, `retainedFactor: 0.95`).
  5. `CASH_DROP` — Premio en efectivo acreditado al instante (conservado incluso tras crash).
  6. `WHEEL_PORTAL` — Escalada directa a la Ruleta Cósmica.

### 2.3 Modo `EARN` ("HOW MUCH DO YOU WANT TO EARN" — Limbo Cenital)
- **Rango de multiplicador objetivo:** $M \in [1.01\times, 10000.00\times]$ con cuantización exacta a centavos enteros en apuesta y ganancia objetivo.
- **Probabilidad exacta por intento (Sandbox/Demo 53-bit Crypto RNG):**
  $$P(\text{éxito por intento}) = \min\!\left(0.9505,\; \frac{0.96}{M}\right)$$
- **Probabilidad acumulada en $N \in [1, 1000]$ intentos:**
  $$P_{\text{acum}}(N) = 1 - \left(1 - P\right)^N = -\operatorname{expm1}\!\left(N \cdot \ln(1 - P)\right)$$
- **Resolución RGS Live (`mode: "earn"`):** El servidor RGS extrae el libro certificado desde `books_earn.jsonl.zst` / `lookUpTable_earn_0.csv` (con eventos `earn_start` → `earn_path_glide` → `earn_goal_win` / `earn_settle`), garantizando RTP exacto `96.0000%` en auditoría automática de Stake Engine.

---

## 3. Verificación Matemática Automatizada
El script `generate_math_v2.py` ejecuta una auditoría independiente tras la compresión `zstd`:
1. Descomprime cada `books_<mode>.jsonl.zst` en memoria y verifica `100,000` registros exactos.
2. Verifica correspondencia 1:1 de `id` (`0..99999`) y `payoutMultiplier` entre `.jsonl.zst` y `lookUpTable_<mode>_0.csv`.
3. Verifica `weight >= 1` en todos los libros y `Σ weight == 10,000,000`.
4. Verifica $\left|\frac{\sum w_i \cdot m_i}{10^7 \cdot 100 \cdot \text{cost}} - 0.96\right| < 10^{-5}$.
