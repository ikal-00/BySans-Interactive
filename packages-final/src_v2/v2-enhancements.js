/* ============================================================================
   Endless Descent v2.0 (Phase 1) — Astro-Cat, Pandora & X-Ray Overlays +
   Stake-Native Turbo (T), Random Drop (R) & Smart Auto-Pilot Controller
   BySans Interactive
   ============================================================================ */

(function initEndlessDescentPhase1() {
  const MAX_BOOT_ATTEMPTS = 600;
  let bootAttempts = 0;

  function boot() {
    const engine = window.__engine;
    const gameState = window.__gameState;
    const renderer = window.__renderer;
    const controls = window.__edControls;

    if (!engine || !gameState || !renderer || !controls) {
      bootAttempts++;
      if (bootAttempts < MAX_BOOT_ATTEMPTS) {
        setTimeout(boot, 50);
      }
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const isReplay = params.get('replay') === 'true';
    const getRgs = () => controls.rgs || null;
    const isSocial = () => !!(getRgs()?.session?.isSocial || params.get('social') === 'true');
    const isEs = () => !isSocial() && (controls.getLang ? controls.getLang() === 'es' : (params.get('lang') || '').toLowerCase().startsWith('es'));
    if (document.documentElement) {
      document.documentElement.lang = isEs() ? 'es' : 'en';
    }

    // Shared RGS, Multi-Currency, Math & OWASP-Safe HTML Escape Helpers
    const getCurrSymbol = () => {
      const r = getRgs();
      return r && typeof r.getCurrencySymbol === 'function' ? r.getCurrencySymbol() : '$';
    };
    const formatCurr = val => {
      const n = Number.isFinite(val) ? val : 0;
      const r = getRgs();
      if (r && typeof r.formatCurrency === 'function') return r.formatCurrency(n);
      const sign = n < 0 ? '-' : '';
      return `${sign}${getCurrSymbol()}${Math.abs(n).toFixed(2)}`;
    };
    const formatBal = val => {
      const n = Number.isFinite(val) ? val : 0;
      const r = getRgs();
      if (r && typeof r.formatBalance === 'function') return r.formatBalance(n);
      return formatCurr(n);
    };
    const notifyToast = (msg, type = 'info', dur = 3500) => {
      const r = getRgs();
      if (r && typeof r.showToast === 'function') r.showToast(msg, type, dur);
    };
    const escapeHtml = str => {
      const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return String(str ?? '').replace(/[&<>]/g, ch => map[ch]).replaceAll('"', '&quot;').replaceAll("'", '&#39;');
    };
    const calcRowMult = (rows, mines) => {
      const r = Math.max(1, Math.min(15, parseInt(rows, 10) || 1));
      const m = Math.max(1, Math.min(4, parseInt(mines, 10) || 1));
      const raw = 0.96 * Math.pow(5 / (5 - m), r);
      return Math.min(10000, Math.floor(raw * 10000) / 10000);
    };
    const prefersReducedMotion = () =>
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ------------------------------------------------------------------------
    // 1. Mount DOM Containers (Fast-Play Rail, Auto-Pilot Drawer, Buff Strip, Event Stage)
    // ------------------------------------------------------------------------
    const eventStage = document.createElement('div');
    eventStage.id = 'v2-event-stage';
    eventStage.className = 'v2-event-stage';
    eventStage.setAttribute('aria-live', 'polite');
    document.body.appendChild(eventStage);

    const buffStrip = document.createElement('div');
    buffStrip.id = 'v2-buff-strip';
    buffStrip.className = 'v2-buff-strip';
    buffStrip.setAttribute('aria-live', 'polite');
    document.body.appendChild(buffStrip);

    const pandoraToast = document.createElement('div');
    pandoraToast.id = 'v2-pandora-toast';
    pandoraToast.style.display = 'none';
    pandoraToast.className = 'v2-pandora-toast';
    pandoraToast.setAttribute('role', 'status');
    pandoraToast.setAttribute('aria-live', 'polite');
    document.body.appendChild(pandoraToast);

    let pandoraToastTimer = null;
    function showPandoraEnglishToast(titleText, detailText) {
      if (pandoraToastTimer) {
        clearTimeout(pandoraToastTimer);
        pandoraToastTimer = null;
      }
      pandoraToast.innerHTML = `
        <span class="v2-pandora-kicker">PANDORA CRATE REWARD</span>
        <div class="v2-pandora-toast-title">${escapeHtml(titleText)}</div>
        <div class="v2-pandora-toast-sub">${escapeHtml(detailText)}</div>
      `;
      pandoraToast.style.display = 'block';
      pandoraToastTimer = setTimeout(() => {
        pandoraToast.style.display = 'none';
        pandoraToastTimer = null;
      }, 2900);
    }

    // Helper: Show transient comic banner / splash
    let activeSplashTimer = null;
    function showEventOverlay(html, durationMs = 1750) {
      if (activeSplashTimer) {
        clearTimeout(activeSplashTimer);
        activeSplashTimer = null;
      }
      const d = gameState.turboMode ? Math.max(1250, Math.round(durationMs * 0.78)) : durationMs;
      eventStage.style.setProperty('--v2-dur', `${d}ms`);
      eventStage.innerHTML = html;
      activeSplashTimer = setTimeout(() => {
        eventStage.innerHTML = '';
        activeSplashTimer = null;
      }, d + 60);
    }

    // Helper: Render live active buff badges (dirty-checked to prevent layout thrash)
    let lastBuffHtml = '';
    function refreshBuffStrip() {
      const es = isEs();
      const pills = [];

      if (engine.state === 'PLAYING' && engine.hasCatLife) {
        pills.push(`
          <div class="v2-buff-pill cat-life">
            <img src="./assets/caja_gato_v7.webp?v=27" width="22" height="22" decoding="async" alt="Astro-Cat" />
            <span>${es ? 'ASTRO-CAT · 1 VIDA FELINA' : 'ASTRO-CAT · FELINE LIFE'}</span>
          </div>
        `);
      }

      if (engine.state === 'PLAYING' && engine.hasActiveShield && engine.hasTitanShield) {
        pills.push(`
          <div class="v2-buff-pill titan-shield">
            <span>🛡️ ${es ? 'ESCUDO TITÁN · 95%' : 'TITAN SHIELD · 95%'}</span>
          </div>
        `);
      }

      if (
        engine.state === 'PLAYING' &&
        engine.xrayScannedRow === engine.currentRow &&
        Array.isArray(engine.xrayRevealedMines) &&
        engine.xrayRevealedMines.length > 0
      ) {
        const lanesStr = engine.xrayRevealedMines.map(l => `#${l + 1}`).join(', ');
        pills.push(`
          <div class="v2-buff-pill xray-radar">
            <span>📡 ${es ? `RADAR X-RAY · MINA EN ${lanesStr}` : `X-RAY RADAR · MINE AT ${lanesStr}`}</span>
          </div>
        `);
      }

      if ((engine.isSlotActive || renderer.isSlotActive) && engine.slotComboStreak >= 2) {
        const mult = engine.slotComboStreak === 2 ? 2 : 3;
        pills.push(`
          <div class="v2-buff-pill slot-combo">
            <span>🔥 ${es ? `RACHA SLOT COMBO ×${mult}` : `SLOT COMBO STREAK ×${mult}`}</span>
          </div>
        `);
      }

      const nextHtml = pills.join('');
      if (nextHtml !== lastBuffHtml) {
        lastBuffHtml = nextHtml;
        buffStrip.innerHTML = nextHtml;
      }
    }

    // ------------------------------------------------------------------------
    // 2. Subscribe to Phase 1 Engine Events (Astro-Cat, Pandora, X-Ray, Slot Rescue)
    // ------------------------------------------------------------------------
    if (engine.onCatEvent) {
      engine.onCatEvent(ev => {
        const es = isEs();
        if (ev.type === 'NINE_LIVES_SAVE') {
          showEventOverlay(`
            <div class="v2-cat-splash">
              <img src="./assets/caja_gato_v7.webp?v=27" width="210" height="210" decoding="async" alt="Astro-Cat 9 Lives Save" />
              <div class="v2-comic-banner cat-theme">
                ${es ? '¡MIAU! SALVADO POR ASTRO-CAT' : 'MEOW! 9-LIVES SAVE!'}
                <span class="v2-comic-sub">${es ? '85% MULTIPLICADOR SALVADO · SIGUE EL DESCENSO' : '85% MULTIPLIER SAVED · DESCENT CONTINUES'}</span>
              </div>
            </div>
          `, 1650);
        } else if (ev.type === 'CAT_LIFE') {
          showEventOverlay(`
            <div class="v2-cat-splash">
              <img src="./assets/caja_gato_v7.webp?v=27" width="168" height="168" decoding="async" alt="Astro-Cat Life" style="width:168px;height:168px;" />
              <div class="v2-comic-banner cat-theme">
                ${es ? '¡CAJA ASTRO-CAT ACTIVADA!' : 'ASTRO-CAT CRATE UNLOCKED!'}
                <span class="v2-comic-sub">${es ? '+1 VIDA FELINA GRATIS (BLOQUEA 1 MINA AL 85%)' : '+1 FREE FELINE LIFE (BLOCKS 1 MINE AT 85%)'}</span>
              </div>
            </div>
          `, 1450);
        } else if (ev.type === 'CAT_BOOST') {
          showEventOverlay(`
            <div class="v2-cat-splash">
              <img src="./assets/caja_gato_v7.webp?v=27" width="168" height="168" decoding="async" alt="Astro-Cat Purr Boost" style="width:168px;height:168px;" />
              <div class="v2-comic-banner cat-theme">
                ${es ? '¡PURR BOOST ×1.8!' : 'PURR BOOST ×1.8!'}
                <span class="v2-comic-sub">${es ? 'ASTRO-CAT MULTIPLICA TU PREMIO ×1.8' : 'ASTRO-CAT BOOSTS YOUR PRIZE ×1.8'}</span>
              </div>
            </div>
          `, 1400);
        }
        refreshBuffStrip();
      });
    }

    if (engine.onPandoraEvent) {
      engine.onPandoraEvent(ev => {
        // Always present Pandora Crate reward clearly in English as requested
        let title = 'PANDORA MYSTERY REWARD!';
        let sub = '';

        if (ev.type === 'XRAY_RADAR') {
          const revealed = ev.revealedMines || [];
          const lanes = revealed.map(l => `#${l + 1}`).join(' & ');
          const noun = revealed.length > 1 ? 'mines' : 'a mine';
          title = '📡 X-RAY RADAR UNLOCKED!';
          sub = `Revealed ${noun} in Row ${ev.scannedRow} (Gate ${lanes})!`;
        } else if (ev.type === 'MULT_SURGE') {
          title = `⚡ ×${ev.boost} MULTIPLIER BOOST!`;
          sub = isSocial()
            ? `Your active win multiplier was boosted by ${ev.boost}×!`
            : `Your active payout multiplier was boosted by ${ev.boost}×!`;
        } else if (ev.type === 'FREE_SHIELD') {
          title = '🛡️ FREE QUANTUM SHIELD!';
          sub = 'Shield equipped! Blocks 1 mine hit & saves 50% of your multiplier.';
        } else if (ev.type === 'TITAN_SHIELD') {
          title = '🛡️ TITAN SHIELD UPGRADE!';
          sub = 'Super Shield armed! Blocks 1 mine hit & saves 95% of your multiplier.';
        } else if (ev.type === 'CASH_DROP') {
          const amt = typeof ev.cashAmount === 'number' ? formatCurr(ev.cashAmount) : String(ev.cashAmount);
          title = isSocial()
            ? `✨ +${amt} INSTANT WIN (+${ev.cashMult}×)!`
            : `💵 +${amt} INSTANT CASH (+${ev.cashMult}×)!`;
          sub = isSocial()
            ? 'Added straight to your balance — yours to keep even if you crash!'
            : 'Credited straight to your balance — yours to keep even if you crash!';
        } else if (ev.type === 'WHEEL_PORTAL') {
          title = '🎡 COSMIC WHEEL BONUS!';
          sub = "Bonus portal opened! Entering Mr. Dollar's Prize Wheel!";
        }

        showPandoraEnglishToast(title, sub);
        refreshBuffStrip();
      });
    }

    if (engine.onSlotRescue) {
      engine.onSlotRescue(spin => {
        const es = isEs();
        showEventOverlay(`
          <div class="v2-pandora-card">
            <div class="v2-comic-banner rescue-theme">
              🎩 ${es ? '¡RESCATE DE MR. DOLLAR!' : 'MR. DOLLAR RESCUE!'}
              <span class="v2-comic-sub">${es ? `"¡NO EN MI TURNO!" · PREMIO GARANTIZADO +${spin.multiplier}×` : `"NOT ON MY WATCH!" · GUARANTEED +${spin.multiplier}× WIN`}</span>
            </div>
          </div>
        `, 1750);
      });
    }

    if (engine.onXrayUpdate) {
      engine.onXrayUpdate(() => refreshBuffStrip());
    }
    engine.onStateChange(() => {
      refreshBuffStrip();
      syncRailButtons();
    });
    engine.onStep(() => {
      refreshBuffStrip();
      syncRailButtons();
    });
    if (engine.onSlotSpin) {
      engine.onSlotSpin(() => refreshBuffStrip());
    }

    // In Replay mode, skip mounting Auto-Pilot rail, Advanced drawer, and EARN trigger orb
    // while keeping EARN Arena & window.__edReplayEarn available for earn_* replay playback!

    // ------------------------------------------------------------------------
    // 3. Fast-Play Right Rail — Redesigned Premium AUTO Command Pod
    //    (Turbo & Random eliminated; AUTO expands vertically, centered hero icon,
    //     clearly visible Modo Avanzado toggle & full-featured configuration panel)
    // ------------------------------------------------------------------------
    const rail = document.createElement('div');
    rail.id = 'v2-fastplay-rail';
    rail.className = 'v2-fastplay-rail';
    rail.innerHTML = `
      <div class="v2-auto-card" id="v2-auto-card">
        <!-- Top Status Bar & Strategy Badge -->
        <div class="v2-auto-header">
          <div class="v2-auto-badge" id="v2-auto-badge">
            <span class="v2-badge-pulse" id="v2-auto-dot"></span>
            <span class="v2-badge-txt" id="v2-auto-badge-txt">AUTO</span>
          </div>
          <span class="v2-auto-tag" id="v2-auto-strat-tag">HUNTER</span>
        </div>

        <!-- Much larger, clean, centered hero icon with concentric cybernetic halo -->
        <div class="v2-auto-hero-wrap" id="v2-auto-hero-wrap" title="Smart Auto-Pilot">
          <div class="v2-auto-hero-halo"></div>
          <svg class="v2-auto-hero-svg" viewBox="0 0 54 54" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="v2-auto-core-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#38bdf8" />
                <stop offset="100%" stop-color="#0284c7" />
              </linearGradient>
            </defs>
            <!-- Outer Tactical Radar Ring -->
            <circle cx="27" cy="27" r="24" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 3" class="v2-orbit-ring" opacity="0.5" />
            <circle cx="27" cy="27" r="17" stroke="currentColor" stroke-width="1.4" opacity="0.75" />
            <!-- Cardinal Compass Pips -->
            <line x1="27" y1="3" x2="27" y2="7" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            <line x1="27" y1="47" x2="27" y2="51" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            <line x1="3" y1="27" x2="7" y2="27" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            <line x1="47" y1="27" x2="51" y2="27" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            <!-- Center Drone / Quantum AI Glyph -->
            <polygon points="27,14 34,31 27,27 20,31" fill="url(#v2-auto-core-grad)" stroke="#080b11" stroke-width="1.8" />
            <circle cx="27" cy="27" r="3.2" fill="#00f0ff" />
          </svg>
        </div>

        <!-- Title & Sub Telemetry -->
        <div class="v2-auto-meta">
          <div class="v2-auto-title-main">AUTO PILOT</div>
          <div class="v2-auto-telemetry" id="v2-auto-telemetry">10 RNDS · TURBO</div>
        </div>

        <!-- Primary Action CTA (INICIAR / DETENER) -->
        <button type="button" class="v2-auto-launch-btn" id="v2-btn-auto-launch">
          <span class="v2-launch-icon" id="v2-auto-cta-icon" aria-hidden="true">▶</span>
          <span class="v2-launch-lbl" id="v2-auto-cta-label">${isEs() ? 'INICIAR' : 'START'}</span>
        </button>

        <!-- Clearly visible "Avanzado" Mode Toggle Button -->
        <button type="button" class="v2-auto-adv-toggle" id="v2-btn-advanced-toggle" aria-expanded="false" aria-controls="v2-advanced-panel" title="${isEs() ? 'Configurar Modo Avanzado' : 'Configure Advanced Mode'}">
          <span class="v2-adv-toggle-icon" aria-hidden="true">⚙️</span>
          <span class="v2-adv-toggle-lbl" id="v2-adv-toggle-lbl">${isEs() ? 'AVANZADO' : 'ADVANCED'}</span>
          <span class="v2-adv-toggle-chevron" id="v2-adv-chevron" aria-hidden="true">◀</span>
        </button>
      </div>
    `;
    if (!isReplay) {
      document.body.appendChild(rail);
    }

    const autoCard = rail.querySelector('#v2-auto-card');
    const autoBadge = rail.querySelector('#v2-auto-badge');
    const autoBadgeTxt = rail.querySelector('#v2-auto-badge-txt');
    const autoStratTag = rail.querySelector('#v2-auto-strat-tag');
    const autoHeroWrap = rail.querySelector('#v2-auto-hero-wrap');
    const autoTelemetry = rail.querySelector('#v2-auto-telemetry');
    const btnAutoLaunch = rail.querySelector('#v2-btn-auto-launch');
    const autoCtaIcon = rail.querySelector('#v2-auto-cta-icon');
    const autoCtaLabel = rail.querySelector('#v2-auto-cta-label');
    const btnAdvToggle = rail.querySelector('#v2-btn-advanced-toggle');
    const advToggleLbl = rail.querySelector('#v2-adv-toggle-lbl');
    const advChevron = rail.querySelector('#v2-adv-chevron');

    // ------------------------------------------------------------------------
    // 4. Advanced Auto-Pilot State Machine & Configuration Panel
    // ------------------------------------------------------------------------
    const apState = {
      running: false,
      roundsLimit: 10,
      roundsPlayed: 0,
      wins: 0,
      startBalance: 0,
      strategy: 'HUNTER', // 'HUNTER' | 'SAFE' | 'AGGRESSIVE' | 'RANDOM' | 'FIXED'
      fixedLane: 2,
      targetRows: 3,
      intensity: 'TURBO', // 'NORMAL' (600ms) | 'TURBO' (240ms) | 'QUANTUM' (120ms)
      stopOnBonus: true,
      autoShield: false,
      stopProfit: 0,
      stopLoss: 0,
      clientSeed: (typeof engine.clientSeed === 'string' && engine.clientSeed.trim())
        ? engine.clientSeed.trim()
        : ('stk_' + Math.random().toString(36).substring(2, 9)),
      timerId: null,
      panelOpen: false,
    };

    const advPanel = document.createElement('div');
    advPanel.id = 'v2-advanced-panel';
    advPanel.className = 'v2-advanced-panel';
    advPanel.setAttribute('role', 'dialog');
    advPanel.setAttribute('aria-modal', 'true');
    advPanel.setAttribute('aria-label', isEs() ? 'Panel de Control Avanzado' : 'Advanced Control Panel');

    function renderAdvancedPanelContent() {
      const es = isEs();
      const multEstimate = calcRowMult(apState.targetRows, engine.minesCount || 1);
      const netProfit = apState.running && typeof engine.balance === 'number' ? (engine.balance - apState.startBalance) : 0;
      const profitSign = netProfit >= 0 ? '+' : '';
      const currSym = escapeHtml(getCurrSymbol());
      const safeSeed = escapeHtml(apState.clientSeed);
      const rowUnitPl = es ? 'Filas' : 'Rows';

      advPanel.setAttribute('aria-label', es ? 'Panel de Control Avanzado' : 'Advanced Control Panel');
      advPanel.innerHTML = `
        <div class="v2-adv-header">
          <div class="v2-adv-title-wrap">
            <span class="v2-adv-title-icon" aria-hidden="true">⚙️</span>
            <div>
              <div class="v2-adv-main-title">${es ? 'PILOTO AVANZADO' : 'ADVANCED PILOT'}</div>
              <div class="v2-adv-subtitle">${es ? 'CONTROL AUTÓNOMO & TELEMETRÍA' : 'AUTONOMOUS CONTROL & TELEMETRY'}</div>
            </div>
          </div>
          <button type="button" class="v2-adv-close" id="v2-adv-close" aria-label="${es ? 'Cerrar panel avanzado' : 'Close advanced panel'}">✕</button>
        </div>

        <!-- 1. Velocidad / Intensidad -->
        <div class="v2-adv-section">
          <div class="v2-adv-section-title">
            <span><span aria-hidden="true">⚡</span> ${es ? 'VELOCIDAD / INTENSIDAD' : 'SPEED / INTENSITY'}</span>
            <strong id="v2-adv-intensity-val">${apState.intensity}</strong>
          </div>
          <div class="v2-adv-pills cols-3" id="v2-adv-intensity-group">
            <button type="button" class="v2-adv-pill ${apState.intensity === 'NORMAL' ? 'active' : ''}" data-intensity="NORMAL">
              <span class="v2-pill-main">NORMAL</span>
              <span class="v2-pill-sub">~600ms</span>
            </button>
            <button type="button" class="v2-adv-pill ${apState.intensity === 'TURBO' ? 'active' : ''}" data-intensity="TURBO">
              <span class="v2-pill-main">TURBO</span>
              <span class="v2-pill-sub">~240ms</span>
            </button>
            <button type="button" class="v2-adv-pill quantum ${apState.intensity === 'QUANTUM' ? 'active' : ''}" data-intensity="QUANTUM">
              <span class="v2-pill-main">QUANTUM</span>
              <span class="v2-pill-sub">~120ms</span>
            </button>
          </div>
        </div>

        <!-- 2. Estilo de Navegación -->
        <div class="v2-adv-section">
          <div class="v2-adv-section-title">
            <span><span aria-hidden="true">🎯</span> ${es ? 'ESTILO DE NAVEGACIÓN' : 'FLIGHT STRATEGY'}</span>
            <strong id="v2-adv-strategy-val">${apState.strategy}</strong>
          </div>
          <div class="v2-adv-strategy-grid" id="v2-adv-strategy-group">
            <button type="button" class="v2-adv-strat-btn ${apState.strategy === 'HUNTER' ? 'active' : ''}" data-strat="HUNTER">
              <span class="v2-strat-icon" aria-hidden="true">🎯</span>
              <span class="v2-strat-name">${es ? 'CAZADOR' : 'HUNTER'}</span>
              <span class="v2-strat-desc">${es ? 'Bonos & Gatos' : 'Bonuses & Cats'}</span>
            </button>
            <button type="button" class="v2-adv-strat-btn ${apState.strategy === 'SAFE' ? 'active' : ''}" data-strat="SAFE">
              <span class="v2-strat-icon" aria-hidden="true">🛡️</span>
              <span class="v2-strat-name">${es ? 'SEGURO' : 'SAFE'}</span>
              <span class="v2-strat-desc">${es ? 'Radar Anti-Minas' : 'Dodge Radar'}</span>
            </button>
            <button type="button" class="v2-adv-strat-btn ${apState.strategy === 'AGGRESSIVE' ? 'active' : ''}" data-strat="AGGRESSIVE">
              <span class="v2-strat-icon" aria-hidden="true">⚡</span>
              <span class="v2-strat-name">${es ? 'AGRESIVO' : 'AGGRESSIVE'}</span>
              <span class="v2-strat-desc">${es ? 'Multiplicador Máx' : (isSocial() ? 'High Win' : 'High Payout')}</span>
            </button>
            <button type="button" class="v2-adv-strat-btn ${apState.strategy === 'RANDOM' ? 'active' : ''}" data-strat="RANDOM">
              <span class="v2-strat-icon" aria-hidden="true">🎲</span>
              <span class="v2-strat-name">${es ? 'AZAR' : 'RANDOM'}</span>
              <span class="v2-strat-desc">${es ? 'Aleatorio Seguro' : 'Safe Random'}</span>
            </button>
            <button type="button" class="v2-adv-strat-btn full-col ${apState.strategy === 'FIXED' ? 'active' : ''}" data-strat="FIXED">
              <span class="v2-strat-icon" aria-hidden="true">📍</span>
              <span class="v2-strat-name">${es ? 'CARRIL FIJO' : 'FIXED LANE'}</span>
              <span class="v2-strat-desc">${es ? 'Trayectoria Directa' : 'Direct Path'} (#${apState.fixedLane + 1})</span>
            </button>
          </div>

          <div class="v2-adv-fixed-lane-wrap" id="v2-adv-fixed-lane-wrap" style="display: ${apState.strategy === 'FIXED' ? 'block' : 'none'};">
            <div class="v2-adv-sublabel">${es ? 'CARRIL OBJETIVO (ESQUIVA X-RAY):' : 'TARGET LANE (RADAR DODGE):'}</div>
            <div class="v2-adv-pills cols-5" id="v2-adv-lane-group">
              ${[0, 1, 2, 3, 4].map(l => `
                <button type="button" class="v2-adv-pill ${apState.fixedLane === l ? 'active' : ''}" data-lane="${l}">#${l + 1}</button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- 3. Límite de Rondas & Retiro -->
        <div class="v2-adv-section">
          <div class="v2-adv-section-title">
            <span><span aria-hidden="true">📊</span> ${es ? 'LÍMITE DE RONDAS' : 'ROUNDS LIMIT'}</span>
            <strong id="v2-adv-rounds-val">${apState.roundsLimit === Infinity ? '∞' : apState.roundsLimit}</strong>
          </div>
          <div class="v2-adv-pills cols-5" id="v2-adv-rounds-group">
            ${[5, 10, 25, 50, Infinity].map(v => `
              <button type="button" class="v2-adv-pill ${apState.roundsLimit === v ? 'active' : ''}" data-rounds="${v === Infinity ? 'INF' : v}">${v === Infinity ? '∞' : v}</button>
            `).join('')}
          </div>
        </div>

        <div class="v2-adv-section">
          <div class="v2-adv-section-title">
            <label for="v2-adv-rows-slider"><span aria-hidden="true">🏆</span> ${isSocial() ? 'COLLECT AFTER ROWS' : (es ? 'COBRAR TRAS FILAS (CASHOUT)' : 'CASHOUT AFTER ROWS')}</label>
            <strong id="v2-adv-rows-val">${apState.targetRows} ${es ? (apState.targetRows === 1 ? 'FILA' : 'FILAS') : (apState.targetRows === 1 ? 'ROW' : 'ROWS')} (~${multEstimate.toFixed(2)}×)</strong>
          </div>
          <input type="range" class="v2-adv-range" id="v2-adv-rows-slider" min="1" max="10" value="${apState.targetRows}" />
          <div class="v2-adv-range-marks">
            <span>1 ${es ? 'Fila' : 'Row'}</span>
            <span>3 ${rowUnitPl}</span>
            <span>5 ${rowUnitPl}</span>
            <span>10 ${rowUnitPl}</span>
          </div>
        </div>

        <!-- 4. Gestión de Riesgo & Eventos -->
        <div class="v2-adv-section">
          <div class="v2-adv-section-title">
            <span><span aria-hidden="true">🛡️</span> ${es ? 'PROTECCIÓN DE SALDO & EVENTOS' : 'RISK CONTROLS & EVENTS'}</span>
          </div>
          <div class="v2-adv-toggles-list">
            <label class="v2-adv-toggle-row">
              <div class="v2-toggle-info">
                <span class="v2-toggle-title"><span aria-hidden="true">🎡</span> ${es ? 'Pausar en Minijuego de Bono' : 'Pause on Bonus Trigger'}</span>
                <span class="v2-toggle-desc">${es ? 'Pausa el piloto para girar Ruleta o Slot VIP' : 'Pause to play Wheel or Slot VIP manually'}</span>
              </div>
              <input type="checkbox" class="v2-adv-checkbox" id="v2-adv-stop-bonus" ${apState.stopOnBonus ? 'checked' : ''} />
            </label>

            <label class="v2-adv-toggle-row">
              <div class="v2-toggle-info">
                <span class="v2-toggle-title"><span aria-hidden="true">🛡️</span> ${es ? 'Escudo Cuántico Automático' : 'Auto Quantum Shield'}</span>
                <span class="v2-toggle-desc">${isSocial() ? 'Enable shield (+25%) before each round if inactive' : (es ? 'Activa escudo (+25%) antes de cada lanzamiento' : 'Activate shield (+25%) before each round if inactive')}</span>
              </div>
              <input type="checkbox" class="v2-adv-checkbox" id="v2-adv-auto-shield" ${apState.autoShield ? 'checked' : ''} />
            </label>
          </div>

          <div class="v2-adv-limits-grid">
            <div class="v2-adv-limit-item">
              <label for="v2-adv-stop-profit">${es ? 'STOP GANANCIA (+)' : 'STOP ON PROFIT (+)'}</label>
              <div class="v2-limit-input-wrap">
                <span class="v2-limit-curr">${currSym}</span>
                <input type="number" id="v2-adv-stop-profit" placeholder="${es ? 'Sin límite' : 'No limit'}" min="0" step="1" value="${apState.stopProfit > 0 ? apState.stopProfit : ''}" />
              </div>
            </div>
            <div class="v2-adv-limit-item">
              <label for="v2-adv-stop-loss">${es ? 'STOP PÉRDIDA (-)' : 'STOP ON LOSS (-)'}</label>
              <div class="v2-limit-input-wrap">
                <span class="v2-limit-curr">${currSym}</span>
                <input type="number" id="v2-adv-stop-loss" placeholder="${es ? 'Sin límite' : 'No limit'}" min="0" step="1" value="${apState.stopLoss > 0 ? apState.stopLoss : ''}" />
              </div>
            </div>
          </div>
        </div>

        <!-- 5. Semilla Cliente & Provably Fair -->
        <div class="v2-adv-section">
          <div class="v2-adv-section-title">
            <label for="v2-adv-client-seed"><span aria-hidden="true">🎲</span> ${es ? 'SEMILLA CLIENTE & PROVABLY FAIR' : 'CLIENT SEED & PROVABLY FAIR'}</label>
            <span class="v2-adv-badge-fair">✓ ${es ? 'VERIFICADO' : 'VERIFIED'}</span>
          </div>
          <div class="v2-adv-seed-box">
            <input type="text" class="v2-adv-seed-input" id="v2-adv-client-seed" maxlength="64" value="${safeSeed}" spellcheck="false" autocomplete="off" />
            <button type="button" class="v2-adv-seed-btn" id="v2-btn-randomize-seed" title="${es ? 'Generar nueva semilla' : 'Generate new seed'}">🎲 REROLL</button>
          </div>
          <div class="v2-adv-seed-info">${es ? 'Hash SHA-256 verificado · Control criptográfico de usuario' : 'SHA-256 verified · User cryptographic fairness'}</div>
        </div>

        <!-- 6. Telemetría de Sesión -->
        <div class="v2-adv-stats-strip">
          <div class="v2-adv-stat-block">
            <span class="v2-stat-lbl">${es ? 'JUGADAS' : 'PLAYED'}</span>
            <strong class="v2-stat-val" id="v2-adv-stat-rounds">${apState.roundsPlayed} / ${apState.roundsLimit === Infinity ? '∞' : apState.roundsLimit}</strong>
          </div>
          <div class="v2-adv-stat-block">
            <span class="v2-stat-lbl">${es ? 'VICTORIAS' : 'WINS'}</span>
            <strong class="v2-stat-val green" id="v2-adv-stat-wins">${apState.wins}</strong>
          </div>
          <div class="v2-adv-stat-block">
            <span class="v2-stat-lbl">${es ? 'P&L SESIÓN' : 'SESSION P&L'}</span>
            <strong class="v2-stat-val" id="v2-adv-stat-pnl" style="color:${netProfit >= 0 ? '#10b981' : '#f87171'}">${profitSign}${formatCurr(netProfit)}</strong>
          </div>
        </div>

        <!-- 7. Footer CTA -->
        <div class="v2-adv-footer">
          <button type="button" class="v2-adv-cta-btn ${apState.running ? 'stop-mode' : ''}" id="v2-adv-btn-run">
            ${apState.running ? (es ? '⏹ DETENER PILOTO' : '⏹ STOP AUTO-PILOT') : (es ? '▶ INICIAR PILOTO AVANZADO' : '▶ START ADVANCED PILOT')}
          </button>
        </div>
      `;

      // Wire interactive events
      advPanel.querySelector('#v2-adv-close')?.addEventListener('click', () => toggleAdvancedPanel(false));

      // Intensity Pills
      advPanel.querySelectorAll('[data-intensity]').forEach(b => {
        b.addEventListener('click', () => {
          apState.intensity = b.dataset.intensity;
          if (apState.intensity === 'QUANTUM' || apState.intensity === 'TURBO') {
            gameState.turboMode = true;
          } else {
            gameState.turboMode = false;
          }
          renderAdvancedPanelContent();
          syncAutoCard();
        });
      });

      // Strategy Buttons
      advPanel.querySelectorAll('[data-strat]').forEach(b => {
        b.addEventListener('click', () => {
          apState.strategy = b.dataset.strat;
          renderAdvancedPanelContent();
          syncAutoCard();
        });
      });

      // Lane Buttons
      advPanel.querySelectorAll('[data-lane]').forEach(b => {
        b.addEventListener('click', () => {
          apState.fixedLane = parseInt(b.dataset.lane, 10);
          renderAdvancedPanelContent();
          syncAutoCard();
        });
      });

      // Rounds Pills
      advPanel.querySelectorAll('[data-rounds]').forEach(b => {
        b.addEventListener('click', () => {
          apState.roundsLimit = b.dataset.rounds === 'INF' ? Infinity : parseInt(b.dataset.rounds, 10);
          renderAdvancedPanelContent();
          syncAutoCard();
        });
      });

      // Cashout Slider (Exact engine multiplier formula for active minesCount!)
      const slider = advPanel.querySelector('#v2-adv-rows-slider');
      slider?.addEventListener('input', () => {
        apState.targetRows = parseInt(slider.value, 10) || 1;
        const est = calcRowMult(apState.targetRows, engine.minesCount || 1);
        const lbl = advPanel.querySelector('#v2-adv-rows-val');
        if (lbl) lbl.textContent = `${apState.targetRows} ${es ? (apState.targetRows === 1 ? 'FILA' : 'FILAS') : (apState.targetRows === 1 ? 'ROW' : 'ROWS')} (~${est.toFixed(2)}×)`;
      });

      // Toggles
      const chkBonus = advPanel.querySelector('#v2-adv-stop-bonus');
      chkBonus?.addEventListener('change', () => {
        apState.stopOnBonus = !!chkBonus.checked;
      });

      const chkShield = advPanel.querySelector('#v2-adv-auto-shield');
      chkShield?.addEventListener('change', () => {
        apState.autoShield = !!chkShield.checked;
      });

      // Stop Profit / Stop Loss Inputs
      const inpProfit = advPanel.querySelector('#v2-adv-stop-profit');
      inpProfit?.addEventListener('input', () => {
        apState.stopProfit = Math.max(0, parseFloat(inpProfit.value) || 0);
      });

      const inpLoss = advPanel.querySelector('#v2-adv-stop-loss');
      inpLoss?.addEventListener('input', () => {
        apState.stopLoss = Math.max(0, parseFloat(inpLoss.value) || 0);
      });

      // Client Seed (sanitized length & persisted to engine)
      const inpSeed = advPanel.querySelector('#v2-adv-client-seed');
      inpSeed?.addEventListener('input', () => {
        const cleaned = inpSeed.value.trim().slice(0, 64);
        if (cleaned) {
          apState.clientSeed = cleaned;
          if (engine.updateClientSeed) engine.updateClientSeed(apState.clientSeed);
        }
      });

      advPanel.querySelector('#v2-btn-randomize-seed')?.addEventListener('click', () => {
        apState.clientSeed = 'stk_' + Math.random().toString(36).substring(2, 9);
        if (inpSeed) inpSeed.value = apState.clientSeed;
        if (engine.updateClientSeed) engine.updateClientSeed(apState.clientSeed);
        notifyToast(es ? 'Nueva semilla criptográfica generada.' : 'New cryptographic seed generated.', 'info', 2000);
      });

      // Panel CTA (2-step confirmation required before starting autoplay)
      advPanel.querySelector('#v2-adv-btn-run')?.addEventListener('click', () => {
        if (apState.running) {
          stopAutoPilot();
        } else {
          requestAutoPilotStart(() => {
            if (window.innerWidth <= 768) {
              toggleAdvancedPanel(false);
            }
          });
        }
      });
    }

    if (!isReplay) {
      document.body.appendChild(advPanel);
      renderAdvancedPanelContent();
    }

    function toggleAdvancedPanel(forceState) {
      const wasOpen = apState.panelOpen;
      apState.panelOpen = forceState !== undefined ? !!forceState : !apState.panelOpen;
      if (apState.panelOpen && typeof closeEarnWindow === 'function' && earnState?.open) {
        closeEarnWindow(false);
      }
      advPanel.classList.toggle('open', apState.panelOpen);
      btnAdvToggle.classList.toggle('active', apState.panelOpen);
      btnAdvToggle.setAttribute('aria-expanded', apState.panelOpen ? 'true' : 'false');
      if (apState.panelOpen) {
        renderAdvancedPanelContent();
        requestAnimationFrame(() => advPanel.querySelector('#v2-adv-close')?.focus?.());
      } else if (wasOpen) {
        btnAdvToggle.focus?.();
      }
    }

    // Dismiss Advanced Auto-Pilot panel when tapping outside on mobile/tablet
    document.addEventListener('pointerdown', e => {
      if (!apState.panelOpen || window.innerWidth > 900) return;
      const el = e.target && e.target.nodeType === 1 ? e.target : e.target?.parentElement;
      if (el && typeof el.closest === 'function' && !el.closest('#v2-advanced-panel, #v2-fastplay-rail')) {
        toggleAdvancedPanel(false);
      }
    });

    // ------------------------------------------------------------------------
    // 5. Smart Lane Picker (Shared by Auto-Pilot & Tactical Key Shortcuts)
    // ------------------------------------------------------------------------
    function canPickLaneNow() {
      return (
        engine.state === 'PLAYING' &&
        !gameState.isHitStopActive &&
        !engine.isWheelActive &&
        !engine.isSlotActive &&
        !renderer.isRouletteActive &&
        !renderer.isSlotActive &&
        !renderer.isWheelSpinning &&
        !renderer.isSlotSpinning &&
        engine.wheelProfile !== 'BONUS_BUY' &&
        engine.slotBundle?.profile !== 'BONUS_BUY' &&
        !(controls.isModalOpen && controls.isModalOpen())
      );
    }

    function pickSmartLane(strategy = 'HUNTER') {
      const row = engine.currentRow;
      const xrayBad =
        engine.xrayScannedRow === row && Array.isArray(engine.xrayRevealedMines)
          ? engine.xrayRevealedMines
          : [];
      const candidates = [0, 1, 2, 3, 4].filter(l => !xrayBad.includes(l));
      const pool = candidates.length > 0 ? candidates : [0, 1, 2, 3, 4];

      if (strategy === 'FIXED') {
        if (pool.includes(apState.fixedLane)) return apState.fixedLane;
        return pool[Math.floor(Math.random() * pool.length)];
      }

      if (strategy === 'HUNTER' || strategy === 'AGGRESSIVE') {
        const sp = engine.getSpecialsForRow(row);
        // Priority: Astro-Cat -> Pandora -> Wheel -> Alien -> Golden (always dodging X-Ray mines!)
        const priorityOrder = [sp.catLane, sp.pandoraLane, sp.wheelLane, sp.alienLane, sp.goldenLane];
        for (const lane of priorityOrder) {
          if (lane !== null && lane !== undefined && pool.includes(lane)) {
            return lane;
          }
        }
      }

      if (strategy === 'SAFE') {
        // Safe chooses the most central available lane away from outer edges or danger
        const centerPreferred = [2, 1, 3, 0, 4].filter(l => pool.includes(l));
        return centerPreferred.length > 0 ? centerPreferred[0] : pool[0];
      }

      return pool[Math.floor(Math.random() * pool.length)];
    }

    function triggerRandomDrop() {
      if (!canPickLaneNow()) return false;
      const lane = pickSmartLane('RANDOM');
      gameState.selectLaneWithHitStop(lane, false);
      return true;
    }

    function toggleTurbo() {
      if (apState.intensity === 'NORMAL') apState.intensity = 'TURBO';
      else if (apState.intensity === 'TURBO') apState.intensity = 'QUANTUM';
      else apState.intensity = 'NORMAL';

      gameState.turboMode = apState.intensity !== 'NORMAL';
      syncAutoCard();
      if (apState.panelOpen) renderAdvancedPanelContent();
    }

    function syncAutoCard() {
      const es = isEs();
      const isRunning = apState.running;

      autoBadge.classList.toggle('running', isRunning);
      autoHeroWrap.classList.toggle('running', isRunning);
      btnAutoLaunch.classList.toggle('running-mode', isRunning);

      // Strategy Tag
      const stratDisplay = {
        HUNTER: es ? 'CAZADOR' : 'HUNTER',
        SAFE: es ? 'SEGURO' : 'SAFE',
        AGGRESSIVE: es ? 'AGRESIVO' : 'AGGRESSIVE',
        RANDOM: es ? 'AZAR' : 'RANDOM',
        FIXED: `#${apState.fixedLane + 1}`,
      }[apState.strategy] || apState.strategy;
      autoStratTag.textContent = stratDisplay;

      // Telemetry & i18n labels
      if (advToggleLbl) {
        advToggleLbl.textContent = es ? 'AVANZADO' : 'ADVANCED';
      }
      btnAdvToggle.title = es ? 'Configurar Modo Avanzado' : 'Configure Advanced Mode';

      if (isRunning) {
        autoTelemetry.textContent = `R${apState.roundsPlayed}/${apState.roundsLimit === Infinity ? '∞' : apState.roundsLimit} · ${apState.wins}W`;
        autoCtaIcon.textContent = '⏹';
        autoCtaLabel.textContent = es ? 'DETENER' : 'STOP';
      } else {
        const rLimitStr = apState.roundsLimit === Infinity ? '∞' : apState.roundsLimit;
        autoTelemetry.textContent = `${rLimitStr} RNDS · ${apState.intensity}`;
        autoCtaIcon.textContent = '▶';
        autoCtaLabel.textContent = es ? 'INICIAR' : 'START';
      }

      // Update Panel Live Telemetry if open
      if (apState.panelOpen) {
        const statRounds = advPanel.querySelector('#v2-adv-stat-rounds');
        if (statRounds) statRounds.textContent = `${apState.roundsPlayed} / ${apState.roundsLimit === Infinity ? '∞' : apState.roundsLimit}`;

        const statWins = advPanel.querySelector('#v2-adv-stat-wins');
        if (statWins) statWins.textContent = String(apState.wins);

        const statPnl = advPanel.querySelector('#v2-adv-stat-pnl');
        if (statPnl && typeof engine.balance === 'number') {
          const net = isRunning ? (engine.balance - apState.startBalance) : 0;
          const sign = net >= 0 ? '+' : '';
          statPnl.textContent = `${sign}${formatCurr(net)}`;
          statPnl.style.color = net >= 0 ? '#10b981' : '#f87171';
        }

        const lblRows = advPanel.querySelector('#v2-adv-rows-val');
        if (lblRows) {
          const est = calcRowMult(apState.targetRows, engine.minesCount || 1);
          lblRows.textContent = `${apState.targetRows} ${es ? (apState.targetRows === 1 ? 'FILA' : 'FILAS') : (apState.targetRows === 1 ? 'ROW' : 'ROWS')} (~${est.toFixed(2)}×)`;
        }

        const btnAdvRun = advPanel.querySelector('#v2-adv-btn-run');
        if (btnAdvRun) {
          btnAdvRun.classList.toggle('stop-mode', isRunning);
          btnAdvRun.textContent = isRunning ? (es ? '⏹ DETENER PILOTO' : '⏹ STOP AUTO-PILOT') : (es ? '▶ INICIAR PILOTO AVANZADO' : '▶ START ADVANCED PILOT');
        }
      }
    }

    // Backwards-compatible alias for round updates
    const syncRailButtons = syncAutoCard;

    // ------------------------------------------------------------------------
    // 6. Auto-Pilot Execution Loop (Non-Re-Entrant Ticker)
    // ------------------------------------------------------------------------
    function stopAutoPilot() {
      apState.running = false;
      if (apState.timerId) {
        clearTimeout(apState.timerId);
        apState.timerId = null;
      }
      syncAutoCard();
      if (apState.panelOpen) renderAdvancedPanelContent();
      if (typeof syncEarnReadout === 'function' && earnState?.open && !earnState.running) {
        syncEarnReadout(false);
      }
    }

    function startAutoPilot() {
      if (apState.running) return;
      if (earnState?.running) {
        notifyToast(
          isEs() ? 'Detén el modo EARN antes de iniciar Auto-Pilot.' : 'Stop EARN mode before starting Auto-Pilot.',
          'warning',
          3000
        );
        return;
      }
      if (earnState?.open && typeof closeEarnWindow === 'function') {
        closeEarnWindow(false);
      }
      apState.running = true;
      apState.roundsPlayed = 0;
      apState.wins = 0;
      apState.startBalance = engine.balance;

      if (apState.intensity === 'QUANTUM' || apState.intensity === 'TURBO') {
        gameState.turboMode = true;
      } else {
        gameState.turboMode = false;
      }

      syncAutoCard();
      if (apState.panelOpen) renderAdvancedPanelContent();
      if (typeof syncEarnReadout === 'function' && earnState?.open) syncEarnReadout(false);
      scheduleNextAutoTick(100);
    }

    function scheduleNextAutoTick(delayMs) {
      if (!apState.running) return;
      if (apState.timerId) clearTimeout(apState.timerId);

      let pace = delayMs;
      if (pace == null) {
        if (apState.intensity === 'QUANTUM') pace = 110;
        else if (apState.intensity === 'TURBO') pace = 230;
        else pace = 600;
      }
      apState.timerId = setTimeout(runAutoTick, pace);
    }

    async function runAutoTick() {
      if (!apState.running) return;

      // Pause cleanly if Rules/Bonus modal or EARN run is active
      if ((controls.isModalOpen && controls.isModalOpen()) || earnState?.running) {
        scheduleNextAutoTick(500);
        return;
      }

      // Handle Wheel / Slot Bonus triggers
      const inBonus =
        engine.isWheelActive ||
        engine.isSlotActive ||
        renderer.isRouletteActive ||
        renderer.isSlotActive;

      if (inBonus) {
        if (apState.stopOnBonus) {
          stopAutoPilot();
          return;
        }
        if (!renderer.isWheelSpinning && !renderer.isSlotSpinning) {
          controls.triggerPrimary();
        }
        scheduleNextAutoTick(apState.intensity === 'QUANTUM' ? 350 : 800);
        return;
      }

      // Check Stop on Profit & Stop on Loss
      const netProfit = engine.balance - apState.startBalance;
      if (apState.stopProfit > 0 && netProfit >= apState.stopProfit) {
        notifyToast(
          isEs() ? `🎉 Objetivo de ganancia alcanzado (+${formatCurr(netProfit)})` : `🎉 Profit target reached (+${formatCurr(netProfit)})`,
          'success',
          4000
        );
        stopAutoPilot();
        return;
      }

      if (apState.stopLoss > 0 && netProfit <= -apState.stopLoss) {
        notifyToast(
          isEs() ? `⚠️ Límite de stop-loss alcanzado (-${formatCurr(Math.abs(netProfit))})` : `⚠️ Stop-loss limit reached (-${formatCurr(Math.abs(netProfit))})`,
          'warning',
          4000
        );
        stopAutoPilot();
        return;
      }

      // Wait while HitStop or Victory overlay is playing
      if (gameState.isHitStopActive) {
        scheduleNextAutoTick(apState.intensity === 'QUANTUM' ? 80 : 130);
        return;
      }

      // If currently in active flight
      if (engine.state === 'PLAYING') {
        const clearedRows = engine.currentRow - 1;
        const hitAutoTarget =
          engine.autoCashoutTarget && engine.currentMultiplier >= engine.autoCashoutTarget;

        if (clearedRows >= apState.targetRows || hitAutoTarget) {
          apState.wins++;
          await controls.triggerPrimary(); // Cashout!
          syncAutoCard();
          scheduleNextAutoTick(apState.intensity === 'QUANTUM' ? 240 : apState.intensity === 'TURBO' ? 480 : 1100);
          return;
        }

        const chosen = pickSmartLane(apState.strategy);
        await gameState.selectLaneWithHitStop(chosen, true);
        scheduleNextAutoTick(apState.intensity === 'QUANTUM' ? 120 : apState.intensity === 'TURBO' ? 240 : 620);
        return;
      }

      // Otherwise IDLE / WON / CRASHED -> start next round if quota & balance remain
      if (apState.roundsPlayed >= apState.roundsLimit) {
        stopAutoPilot();
        return;
      }

      const willShield = apState.autoShield || engine.shieldPurchased;
      const baseBet = Math.max(0, Number(engine.betAmount) || 0);
      const requiredCost = Math.round(baseBet * (willShield ? 1.25 : 1) * 1e6) / 1e6;
      if (requiredCost <= 0 || engine.balance + 1e-9 < requiredCost) {
        notifyToast(
          isSocial()
            ? 'Insufficient coins to continue Auto-Pilot.'
            : (isEs() ? 'Saldo insuficiente para continuar Auto-Pilot.' : 'Insufficient balance to continue Auto-Pilot.'),
          'warning',
          3500
        );
        stopAutoPilot();
        return;
      }

      // Auto Quantum Shield purchase if configured
      if (apState.autoShield && !engine.shieldPurchased && engine.state !== 'PLAYING') {
        const shieldBtn = document.getElementById('btn-shield-toggle');
        if (shieldBtn && !shieldBtn.classList.contains('active')) {
          shieldBtn.click();
        }
      }

      apState.roundsPlayed++;
      syncAutoCard();
      await controls.triggerPrimary(); // Drop Pod!
      scheduleNextAutoTick(apState.intensity === 'QUANTUM' ? 160 : apState.intensity === 'TURBO' ? 300 : 720);
    }

    // 2-Step Confirmation before activating Auto-Pilot (Engine Approval Compliance)
    function requestAutoPilotStart(onStarted) {
      if (apState.running) return;
      if (earnState?.running) {
        notifyToast(
          isEs() ? 'Detén el modo EARN antes de iniciar Auto-Pilot.' : 'Stop EARN mode before starting Auto-Pilot.',
          'warning',
          3000
        );
        return;
      }
      const es = isEs();
      const soc = isSocial();
      const willShield = apState.autoShield || engine.shieldPurchased;
      const baseAmt = Math.max(0, Number(engine.betAmount) || 0);
      const perRound = Math.round(baseAmt * (willShield ? 1.25 : 1) * 1e6) / 1e6;
      const roundsTxt = apState.roundsLimit === Infinity ? (es ? 'Ilimitadas (∞)' : 'Unlimited (∞)') : String(apState.roundsLimit);
      const estMult = calcRowMult(apState.targetRows, engine.minesCount || 1);
      const rows = [
        [es ? 'Rondas' : 'Rounds', roundsTxt],
        [es ? 'Estrategia / Velocidad' : 'Strategy / Speed', `${apState.strategy} · ${apState.intensity}`],
        [soc ? 'Play per Round' : (es ? 'Monto por Ronda' : 'Per Round'), formatCurr(perRound)],
        [soc ? 'Auto-Collect Target' : (es ? 'Objetivo de Filas' : 'Target Rows'), `${apState.targetRows} (~${estMult.toFixed(2)}×)`],
      ];
      if (apState.stopProfit > 0) rows.push([es ? 'Stop Ganancia' : 'Stop on Win', `+${formatCurr(apState.stopProfit)}`]);
      if (apState.stopLoss > 0) rows.push([es ? 'Stop Pérdida' : 'Stop on Loss', `-${formatCurr(apState.stopLoss)}`]);
      if (typeof window.__edConfirmAction === 'function') {
        window.__edConfirmAction({
          badge: 'AUTO PILOT',
          title: es ? 'Confirmar Piloto Automático' : 'Confirm Auto-Pilot',
          subtitle: soc
            ? 'Review your automated play settings before starting.'
            : (es ? 'Revisa tu configuración automática antes de iniciar.' : 'Review your autoplay settings before starting.'),
          accent: 'emerald',
          rows,
          confirmLabel: es ? 'Confirmar e Iniciar' : 'Confirm & Start',
          onConfirm: () => {
            startAutoPilot();
            if (typeof onStarted === 'function') onStarted();
          },
        });
      } else {
        startAutoPilot();
        if (typeof onStarted === 'function') onStarted();
      }
    }

    // ------------------------------------------------------------------------
    // 7. Wire UI Events & Key Controls
    // ------------------------------------------------------------------------
    btnAutoLaunch.addEventListener('click', () => {
      if (apState.running) stopAutoPilot();
      else requestAutoPilotStart();
    });

    btnAdvToggle.addEventListener('click', () => {
      toggleAdvancedPanel();
    });

    autoHeroWrap.addEventListener('click', () => {
      toggleAdvancedPanel();
    });

    // ------------------------------------------------------------------------
    // 8. "HOW MUCH DO YOU WANT TO EARN" — Ultra-Minimalist Shuffle-Style
    //    Limbo / Top-Down Google-Maps-Arrow Mode (Certified 96.00% RTP)
    // ------------------------------------------------------------------------
    const EARN_RTP = 0.96;
    const EARN_MIN_MULT = 1.01;
    const EARN_MAX_MULT = 10000;
    const EARN_RGS_TIERS = [
      { mult: 1.5, mode: 'earn_1_5x' },
      { mult: 2, mode: 'earn_2x' },
      { mult: 3, mode: 'earn_3x' },
      { mult: 5, mode: 'earn_5x' },
      { mult: 10, mode: 'earn_10x' },
      { mult: 20, mode: 'earn_20x' },
      { mult: 50, mode: 'earn_50x' },
      { mult: 100, mode: 'earn_100x' },
      { mult: 250, mode: 'earn_250x' },
      { mult: 500, mode: 'earn_500x' },
      { mult: 1000, mode: 'earn_1000x' },
      { mult: 2500, mode: 'earn_2500x' },
      { mult: 5000, mode: 'earn_5000x' },
      { mult: 10000, mode: 'earn_10000x' },
    ];

    function pickNearestEarnTier(rawMult) {
      let best = EARN_RGS_TIERS[0];
      let bestDist = Infinity;
      const logTarget = Math.log(Math.max(1.01, rawMult));
      for (const tier of EARN_RGS_TIERS) {
        const d = Math.abs(Math.log(tier.mult) - logTarget);
        if (d < bestDist) {
          bestDist = d;
          best = tier;
        }
      }
      return best;
    }

    const earnState = {
      open: false,
      view: 'config', // 'config' | 'arena'
      running: false,
      bet: 1,
      targetWin: 1000,
      attempts: 10,
      currentAttempt: 0,
      pace: 'calm', // 'calm' | 'flow'
      sizePresetIdx: 1, // 0: Compact, 1: Standard, 2: Large
      pathSeed: 1,
      selectedMask: [true, false, true, false, true],
      candidatePolylines: [],
      activePathIdx: -1,
      arrowProgress: 0,
      lastResult: null, // null | 'win' | 'done' | 'stopped' | 'no_funds'
      lastWinAmount: 0,
      goalPulseStart: 0,
      rafId: null,
      stepTimerId: null,
      positionedOnce: false,
    };

    function fmtMoney(val) {
      const n = Number.isFinite(val) ? val : 0;
      const r = getRgs();
      if (r && typeof r.formatCurrency === 'function') {
        return r.formatCurrency(n);
      }
      return getCurrSymbol() + n.toLocaleString('en-US', {
        minimumFractionDigits: n % 1 === 0 && n >= 100 ? 0 : 2,
        maximumFractionDigits: 2,
      });
    }

    function fmtMoneyExact(val) {
      const n = Number.isFinite(val) ? val : 0;
      const r = getRgs();
      if (r && typeof r.formatCurrency === 'function') {
        return r.formatCurrency(n);
      }
      return getCurrSymbol() + n.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 6,
      });
    }

    function fmtBalanceExact(val) {
      const n = Number.isFinite(val) ? val : 0;
      const r = getRgs();
      if (r && typeof r.formatBalance === 'function') {
        return r.formatBalance(n);
      }
      return fmtMoneyExact(n);
    }

    function fmtPct(prob01) {
      const pct = Math.max(0, Math.min(100, prob01 * 100));
      if (pct >= 10) return pct.toFixed(2) + '%';
      if (pct >= 1) return pct.toFixed(2) + '%';
      if (pct >= 0.1) return pct.toFixed(3) + '%';
      if (pct >= 0.01) return pct.toFixed(4) + '%';
      return pct.toFixed(4) + '%';
    }

    function fmtMult(m) {
      if (!Number.isFinite(m) || m <= 0) return '—';
      if (m >= 1000) {
        return m.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '×';
      }
      return m.toFixed(2) + '×';
    }

    function drawUniform53() {
      if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
        const buf = new Uint32Array(2);
        window.crypto.getRandomValues(buf);
        const hi = buf[0] >>> 5;
        const lo = buf[1] >>> 6;
        return (hi * 67108864 + lo + 1) / 9007199254740992; // strictly in (0, 1]
      }
      return 1 - Math.random();
    }

    // 8.0 Minimalist ASMR Dopamine Web-Audio Synthesizer (Shared Single AudioContext, Respects Global Mute)
    const earnAudio = (() => {
      let actx = null;
      let masterBus = null;
      let masterBusCtx = null;
      let noiseBuf = null;
      let noiseBufCtx = null;
      let lastNativeDedupMs = -9999;

      const PENTATONIC_SCALE = [
        523.25, 587.33, 659.25, 739.99, 783.99,
        880.00, 987.77, 1046.50, 1174.66, 1318.51, 1567.98, 1760.00,
      ];

      function isMuted() {
        if (controls.audio && typeof controls.audio.isMuted === 'function') {
          return !!controls.audio.isMuted();
        }
        const btnAudio = document.getElementById('btn-audio');
        if (btnAudio && btnAudio.classList && !btnAudio.classList.contains('active')) {
          return true;
        }
        return false;
      }

      function ensureCtx(ignoreMute = false) {
        if (!ignoreMute && isMuted()) return null;

        // Share the single main-game AudioContext when available so two AudioContexts never conflict!
        if (controls.audio) {
          try {
            if (!controls.audio.ctx && typeof controls.audio.initContext === 'function') {
              controls.audio.initContext();
            }
            if (controls.audio.ctx) {
              actx = controls.audio.ctx;
            }
          } catch (_) {}
        }

        if (!actx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          try {
            actx = new AC();
          } catch (_) {
            return null;
          }
        }

        if (actx.state === 'suspended' && typeof actx.resume === 'function') {
          actx.resume().catch(() => {});
        }

        if (!masterBus || masterBusCtx !== actx) {
          try {
            const lp = actx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.value = 5800;
            lp.Q.value = 0.65;

            const gain = actx.createGain();
            gain.gain.value = 0.96;

            if (typeof actx.createDynamicsCompressor === 'function') {
              const comp = actx.createDynamicsCompressor();
              comp.threshold.value = -12;
              comp.knee.value = 16;
              comp.ratio.value = 4;
              comp.attack.value = 0.003;
              comp.release.value = 0.12;
              lp.connect(gain);
              gain.connect(comp);
              comp.connect(actx.destination);
            } else {
              lp.connect(gain);
              gain.connect(actx.destination);
            }

            masterBus = lp;
            masterBusCtx = actx;
          } catch (_) {
            return null;
          }
        }

        if (!noiseBuf || noiseBufCtx !== actx) {
          try {
            const sr = actx.sampleRate || 44100;
            const len = Math.max(1, Math.floor(sr * 0.06));
            noiseBuf = actx.createBuffer(1, len, sr);
            const ch = noiseBuf.getChannelData(0);
            for (let i = 0; i < len; i++) {
              ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.18));
            }
            noiseBufCtx = actx;
          } catch (_) {}
        }

        return actx;
      }

      // Gently duck loud Synthwave BGM & drone while inside the calm EARN "Limbo" sanctuary
      function setSanctuaryDuck(active) {
        const na = controls.audio;
        if (!na || !na.ctx) return;
        const t = na.ctx.currentTime;
        if (na.bgmMasterGain) {
          const targetBgm = na.muted ? 0 : (active ? 0.005 : 0.14);
          try {
            na.bgmMasterGain.gain.cancelScheduledValues(t);
            na.bgmMasterGain.gain.setTargetAtTime(targetBgm, t, active ? 0.07 : 0.18);
          } catch (_) {
            na.bgmMasterGain.gain.value = targetBgm;
          }
        }
        if (na.droneGain) {
          const targetDrone = na.muted ? 0 : (active ? 0.0015 : 0.009);
          try {
            na.droneGain.gain.cancelScheduledValues(t);
            na.droneGain.gain.setTargetAtTime(targetDrone, t, active ? 0.07 : 0.18);
          } catch (_) {
            na.droneGain.gain.value = targetDrone;
          }
        }
      }

      function markCaptureClick() {
        lastNativeDedupMs = performance.now();
      }

      function wasCaptureClickHandled(windowMs = 42) {
        return performance.now() - lastNativeDedupMs < windowMs;
      }

      function playBellVoice(ctx, t0, freq, peakGain, attackSec, decaySec, overtoneRatio = 2.0, overtoneGain = 0.26) {
        if (!masterBus) return;
        const t = Math.max(ctx.currentTime, t0);
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peakGain, t + attackSec);
        g.gain.exponentialRampToValueAtTime(0.0001, t + attackSec + decaySec);

        osc.connect(g);
        g.connect(masterBus);
        osc.start(t);
        osc.stop(t + attackSec + decaySec + 0.025);

        if (overtoneGain > 0.001) {
          const osc2 = ctx.createOscillator();
          const g2 = ctx.createGain();
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(freq * overtoneRatio, t);
          const otDecay = decaySec * 0.4;
          g2.gain.setValueAtTime(0.0001, t);
          g2.gain.linearRampToValueAtTime(peakGain * overtoneGain, t + attackSec * 0.8);
          g2.gain.exponentialRampToValueAtTime(0.0001, t + attackSec + otDecay);
          osc2.connect(g2);
          g2.connect(masterBus);
          osc2.start(t);
          osc2.stop(t + attackSec + otDecay + 0.025);
        }
      }

      function playVelvetTransient(ctx, t0, freqHz, qVal, gainVal, durSec = 0.014) {
        if (!noiseBuf || !masterBus || typeof ctx.createBufferSource !== 'function') return;
        const t = Math.max(ctx.currentTime, t0);
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(freqHz, t);
        bp.Q.setValueAtTime(qVal, t);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(gainVal, t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + durSec);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(masterBus);
        src.start(t);
        src.stop(t + durSec + 0.005);
      }

      return {
        setSanctuaryDuck,
        markCaptureClick,
        wasCaptureClickHandled,

        // Tactile lubricated glass/matte switch tap (clearly audible on speakers & headphones)
        uiTap(pitch = 1.0) {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.002;

          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(760 * pitch, t);
          osc.frequency.exponentialRampToValueAtTime(285 * pitch, t + 0.028);

          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.165, t + 0.002);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);

          osc.connect(g);
          g.connect(masterBus);
          osc.start(t);
          osc.stop(t + 0.042);

          playBellVoice(ctx, t, 1174.66 * pitch, 0.062, 0.002, 0.046, 2.0, 0.18);
          playVelvetTransient(ctx, t, 2300 * pitch, 2.4, 0.075, 0.014);
        },

        // Feather-light micro-tick for input focus, slider detents & drag grab/release
        focusTick(pitch = 1.1) {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.002;

          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1040 * pitch, t);
          osc.frequency.exponentialRampToValueAtTime(440 * pitch, t + 0.018);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.092, t + 0.0018);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
          osc.connect(g);
          g.connect(masterBus);
          osc.start(t);
          osc.stop(t + 0.026);

          playVelvetTransient(ctx, t, 2800 * pitch, 3.0, 0.042, 0.009);
        },

        // Deep cushioned physical trigger actuation for Primary CTAs (DROP POD, START, BUY)
        primaryClick(isStop = false) {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.002;

          const sub = ctx.createOscillator();
          const sg = ctx.createGain();
          sub.type = 'sine';
          sub.frequency.setValueAtTime(isStop ? 220 : 260, t);
          sub.frequency.exponentialRampToValueAtTime(isStop ? 105 : 120, t + 0.055);
          sg.gain.setValueAtTime(0.0001, t);
          sg.gain.linearRampToValueAtTime(0.175, t + 0.003);
          sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
          sub.connect(sg);
          sg.connect(masterBus);
          sub.start(t);
          sub.stop(t + 0.072);

          playVelvetTransient(ctx, t, isStop ? 1850 : 2450, 2.3, 0.078, 0.015);
          playBellVoice(ctx, t + 0.004, isStop ? 523.25 : 783.99, 0.105, 0.003, 0.13, 2.0, 0.25);
        },

        // Two-note magnetic lock/release for toggles & Quantum Shield
        toggleSnap(willBeOn) {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.002;
          playVelvetTransient(ctx, t, willBeOn ? 2500 : 1800, 2.6, 0.06, 0.012);
          const n1 = willBeOn ? 523.25 : 698.46;
          const n2 = willBeOn ? 783.99 : 466.16;
          playBellVoice(ctx, t, n1, 0.105, 0.0025, 0.095, 2.0, 0.22);
          playBellVoice(ctx, t + 0.034, n2, 0.118, 0.0025, 0.14, 2.0, 0.25);
        },

        // Silky drawer/modal open & cushioned dismiss
        drawerToggle(opening) {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.002;
          playVelvetTransient(ctx, t, opening ? 2300 : 1650, 2.4, 0.055, 0.012);
          if (opening) {
            playBellVoice(ctx, t, 392.00, 0.095, 0.006, 0.16, 2.0, 0.18);
            playBellVoice(ctx, t + 0.036, 587.33, 0.108, 0.006, 0.22, 2.0, 0.22);
          } else {
            playBellVoice(ctx, t, 493.88, 0.088, 0.005, 0.13, 2.0, 0.16);
            playBellVoice(ctx, t + 0.03, 329.63, 0.082, 0.005, 0.16, 2.0, 0.14);
          }
        },

        // Playful double tactile dice tap for seed reroll
        diceReroll() {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.002;
          playVelvetTransient(ctx, t, 2300, 2.5, 0.065, 0.012);
          playBellVoice(ctx, t, 659.25, 0.105, 0.002, 0.09, 2.0, 0.22);
          playVelvetTransient(ctx, t + 0.044, 2750, 2.5, 0.07, 0.012);
          playBellVoice(ctx, t + 0.044, 880.00, 0.115, 0.002, 0.13, 2.0, 0.26);
        },

        // Soft dampened rubber/wood thud when clicking a disabled or flight-locked control
        lockedThud() {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.002;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(210, t);
          osc.frequency.exponentialRampToValueAtTime(122, t + 0.042);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.095, t + 0.003);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
          osc.connect(g);
          g.connect(masterBus);
          osc.start(t);
          osc.stop(t + 0.056);
        },

        // Welcoming crystal chime when turning global audio back ON
        unmuteChime() {
          const ctx = ensureCtx(true);
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.002;
          playBellVoice(ctx, t, 587.33, 0.11, 0.004, 0.15, 2.0, 0.22);
          playBellVoice(ctx, t + 0.046, 880.00, 0.125, 0.004, 0.22, 2.0, 0.26);
        },

        // Liquid water-droplet chime on path toggle in EARN
        pathToggle(isOn) {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.002;
          playVelvetTransient(ctx, t, isOn ? 2400 : 1900, 2.6, 0.056, 0.011);
          const notes = isOn ? [587.33, 880.0] : [783.99, 523.25];
          playBellVoice(ctx, t, notes[0], 0.145, 0.003, 0.14, 2.0, 0.26);
          playBellVoice(ctx, t + 0.044, notes[1], 0.158, 0.003, 0.18, 2.0, 0.28);
        },

        // Warm Zen harmonic breath when opening/closing EARN portal
        portalToggle(opening) {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.004;
          playVelvetTransient(ctx, t, opening ? 2200 : 1700, 2.5, 0.052, 0.012);
          if (opening) {
            playBellVoice(ctx, t, 392.00, 0.142, 0.010, 0.26, 2.0, 0.24);
            playBellVoice(ctx, t + 0.038, 587.33, 0.154, 0.010, 0.30, 2.0, 0.26);
            playBellVoice(ctx, t + 0.078, 880.00, 0.142, 0.010, 0.34, 2.0, 0.28);
          } else {
            playBellVoice(ctx, t, 587.33, 0.125, 0.007, 0.17, 2.0, 0.20);
            playBellVoice(ctx, t + 0.034, 392.00, 0.118, 0.007, 0.21, 2.0, 0.18);
          }
        },

        // Tactile warm marimba-glass pluck as Google-Maps arrow departs origin
        arrowDepart() {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.002;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(290, t);
          osc.frequency.exponentialRampToValueAtTime(150, t + 0.068);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.158, t + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.078);
          osc.connect(g);
          g.connect(masterBus);
          osc.start(t);
          osc.stop(t + 0.085);

          playVelvetTransient(ctx, t, 2050, 2.8, 0.055, 0.011);
          playBellVoice(ctx, t + 0.003, 523.25, 0.128, 0.003, 0.13, 2.0, 0.25);
        },

        // Ascending Crystal-Kalimba Dopamine Note along every step of the EARN path!
        waypointNote(tierIdx, totalTiers, progress01) {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.001;
          const norm = Math.max(0, Math.min(1, tierIdx / Math.max(1, totalTiers - 1)));
          const scaleIdx = Math.min(
            PENTATONIC_SCALE.length - 1,
            Math.round(norm * (PENTATONIC_SCALE.length - 1))
          );
          const freq = PENTATONIC_SCALE[scaleIdx];
          const gain = 0.142 + 0.068 * progress01;
          playVelvetTransient(ctx, t, Math.min(4200, freq * 2.6), 3.1, 0.042, 0.009);
          playBellVoice(ctx, t, freq, gain, 0.003, 0.16, 2.0, 0.30);
          if (progress01 > 0.48) {
            playBellVoice(ctx, t + 0.005, freq * 1.5, gain * 0.32, 0.003, 0.12, 2.0, 0.18);
          }
        },

        // Warm soothing wooden/marimba settle when stopping calmly along a path
        softSettle(progress01) {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.002;
          const baseF = 329.63 + progress01 * 110;
          playVelvetTransient(ctx, t, 1550, 2.4, 0.048, 0.011);
          playBellVoice(ctx, t, baseF, 0.138, 0.004, 0.12, 1.5, 0.22);
          playBellVoice(ctx, t + 0.032, baseF * 0.75, 0.115, 0.004, 0.15, 1.5, 0.16);
        },

        // Celestial Cmaj9 Crystalline ASMR Dopamine Cascade on reaching Target Goal!
        goalWin(mult = 2) {
          const ctx = ensureCtx();
          if (!ctx || !masterBus) return;
          const t = ctx.currentTime + 0.002;

          // Warm grounding C4 + C5 bloom audible on all speakers
          playBellVoice(ctx, t, 261.63, 0.18, 0.014, 0.58, 0.5, 0.7);

          // Staggered glass-harp Cmaj9 arpeggio
          const chord = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
          chord.forEach((f, idx) => {
            playBellVoice(ctx, t + idx * 0.038, f, 0.182 - idx * 0.007, 0.004, 0.74, 2.0, 0.34);
          });

          if (mult >= 10) {
            playBellVoice(ctx, t + 0.25, 1975.53, 0.13, 0.004, 0.58, 2.0, 0.26);
            playBellVoice(ctx, t + 0.30, 2093.00, 0.15, 0.004, 0.78, 2.0, 0.28);
          }
        },
      };
    })();

    // 8.1 Mount Prominent EARN Portal Button (larger & more attractive than VIP Bonus)
    const earnTriggerBtn = document.createElement('button');
    earnTriggerBtn.id = 'v2-earn-trigger-btn';
    earnTriggerBtn.className = 'v2-earn-trigger-btn';
    earnTriggerBtn.type = 'button';
    earnTriggerBtn.title = isEs() ? 'HOW MUCH DO YOU WANT TO EARN (Atajo: E)' : 'HOW MUCH DO YOU WANT TO EARN (Shortcut: E)';
    earnTriggerBtn.setAttribute('aria-label', 'HOW MUCH DO YOU WANT TO EARN');
    earnTriggerBtn.setAttribute('aria-haspopup', 'dialog');
    earnTriggerBtn.setAttribute('aria-expanded', 'false');
    earnTriggerBtn.innerHTML = `
      <div class="v2-earn-orbit-halo"></div>
      <div class="v2-earn-orbit-ring"></div>
      <div class="v2-earn-btn-inner">
        <span class="v2-earn-btn-kicker">LIMBO</span>
        <svg class="v2-earn-btn-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3.2L19.4 19.6L12 15.8L4.6 19.6L12 3.2Z" fill="#38bdf8" stroke="#f8fafc" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M12 3.2L12 15.8L4.6 19.6L12 3.2Z" fill="#7dd3fc"/>
        </svg>
        <span class="v2-earn-btn-word">EARN</span>
        <span class="v2-earn-btn-sub">TARGET</span>
      </div>
    `;
    if (!isReplay) {
      document.body.appendChild(earnTriggerBtn);
    }

    // 8.2 Mount Resizable Minimalist Floating Window
    const earnWin = document.createElement('div');
    earnWin.id = 'v2-earn-window';
    earnWin.className = 'v2-earn-window';
    earnWin.setAttribute('role', 'dialog');
    earnWin.setAttribute('aria-modal', 'true');
    earnWin.setAttribute('aria-label', 'HOW MUCH DO YOU WANT TO EARN');
    const earnCurrSym = escapeHtml(getCurrSymbol());
    const initEs = isEs();

    earnWin.innerHTML = `
      <div class="v2-earn-header" id="v2-earn-drag-handle">
        <div class="v2-earn-title-wrap">
          <span class="v2-earn-status-dot" aria-hidden="true"></span>
          <span class="v2-earn-title">HOW MUCH DO YOU WANT TO EARN</span>
        </div>
        <div class="v2-earn-header-right">
          <span class="v2-earn-balance-pill" id="v2-earn-bal">${escapeHtml(fmtBalanceExact(engine.balance))}</span>
          <button type="button" class="v2-earn-icon-btn" id="v2-earn-size-btn" title="${initEs ? 'Cambiar tamaño' : 'Cycle window size'}" aria-label="${initEs ? 'Cambiar tamaño' : 'Cycle window size'}">⤢</button>
          <button type="button" class="v2-earn-icon-btn" id="v2-earn-close-btn" title="${initEs ? 'Cerrar' : 'Close'}" aria-label="${initEs ? 'Cerrar' : 'Close'}">✕</button>
        </div>
      </div>

      <div class="v2-earn-config" id="v2-earn-config">
        <div class="v2-earn-grid-2">
          <div class="v2-earn-field">
            <div class="v2-earn-label-row">
              <label class="v2-earn-label" id="v2-earn-lbl-bet" for="v2-earn-bet">${isSocial() ? 'PLAY' : (initEs ? 'APUESTA' : 'BET')}</label>
            </div>
            <div class="v2-earn-input-box">
              <span class="v2-earn-curr" aria-hidden="true">${earnCurrSym}</span>
              <input id="v2-earn-bet" class="v2-earn-input" type="number" inputmode="decimal" min="0.000001" step="any" value="1" />
              <div class="v2-earn-mini-actions">
                <button type="button" class="v2-earn-chip" data-bet-act="half" aria-label="${isSocial() ? 'Half play' : (initEs ? 'Mitad de apuesta' : 'Half bet')}">½</button>
                <button type="button" class="v2-earn-chip" data-bet-act="double" aria-label="${isSocial() ? 'Double play' : (initEs ? 'Duplicar apuesta' : 'Double bet')}">2×</button>
              </div>
            </div>
          </div>

          <div class="v2-earn-field">
            <div class="v2-earn-label-row">
              <label class="v2-earn-label" id="v2-earn-lbl-target" for="v2-earn-target">${initEs ? 'QUIERO GANAR' : 'TARGET WIN'}</label>
              <div class="v2-earn-mini-actions">
                <button type="button" class="v2-earn-chip" data-mult-set="10">10×</button>
                <button type="button" class="v2-earn-chip" data-mult-set="100">100×</button>
                <button type="button" class="v2-earn-chip active" data-mult-set="1000">1k×</button>
              </div>
            </div>
            <div class="v2-earn-input-box">
              <span class="v2-earn-curr" aria-hidden="true">${earnCurrSym}</span>
              <input id="v2-earn-target" class="v2-earn-input" type="number" inputmode="decimal" min="0.000002" step="any" value="1000" />
            </div>
          </div>
        </div>

        <div class="v2-earn-field">
          <div class="v2-earn-label-row">
            <label class="v2-earn-label" id="v2-earn-lbl-tries" for="v2-earn-attempts">${initEs ? 'INTENTOS' : 'ATTEMPTS'}</label>
          </div>
          <div class="v2-earn-attempts-row">
            <div class="v2-earn-input-box v2-earn-attempts-box">
              <input id="v2-earn-attempts" class="v2-earn-input" type="number" inputmode="numeric" min="1" max="1000" step="1" value="10" />
            </div>
            <div class="v2-earn-attempts-pills">
              <button type="button" class="v2-earn-chip" data-tries-set="1">1</button>
              <button type="button" class="v2-earn-chip active" data-tries-set="10">10</button>
              <button type="button" class="v2-earn-chip" data-tries-set="25">25</button>
              <button type="button" class="v2-earn-chip" data-tries-set="100">100</button>
            </div>
          </div>
        </div>

        <div class="v2-earn-metrics">
          <div class="v2-earn-metric">
            <span class="v2-earn-metric-k" id="v2-earn-mk-mult">${initEs ? 'MULTIPLICADOR' : 'MULTIPLIER'}</span>
            <span class="v2-earn-metric-v accent" id="v2-earn-mv-mult">1,000.00×</span>
          </div>
          <div class="v2-earn-metric">
            <span class="v2-earn-metric-k" id="v2-earn-mk-prob">${initEs ? 'PROBABILIDAD' : 'WIN CHANCE'}</span>
            <span class="v2-earn-metric-v" id="v2-earn-mv-prob">0.0960%</span>
          </div>
          <div class="v2-earn-metric">
            <span class="v2-earn-metric-k" id="v2-earn-mk-cum">${initEs ? 'EN 10 INTENTOS' : 'IN 10 TRIES'}</span>
            <span class="v2-earn-metric-v" id="v2-earn-mv-cum">0.9559%</span>
          </div>
        </div>

        <div class="v2-earn-submeta" id="v2-earn-submeta" aria-live="polite">
          <span id="v2-earn-odds-txt">1 : 1,042</span>
          <span id="v2-earn-cost-txt"></span>
        </div>
      </div>

      <div class="v2-earn-livebar" id="v2-earn-livebar">
        <span class="v2-earn-live-target" id="v2-earn-live-summary"></span>
        <span class="v2-earn-live-step" id="v2-earn-live-step" aria-live="polite">0 / 10</span>
      </div>

      <div class="v2-earn-stage" id="v2-earn-stage">
        <canvas class="v2-earn-canvas" id="v2-earn-canvas" role="img" aria-label="${initEs ? 'Mapa cenital de rutas hacia la meta' : 'Top-down navigation paths to target goal'}"></canvas>
        <div class="v2-earn-path-bar">
          <span id="v2-earn-paths-hint">${initEs ? '3 caminos seleccionados (clic para elegir)' : '3 paths selected (click to toggle)'}</span>
          <button type="button" class="v2-earn-shuffle-paths" id="v2-earn-reroll-paths">${initEs ? '↻ Rutas' : '↻ Paths'}</button>
        </div>
      </div>

      <div class="v2-earn-footer">
        <button type="button" class="v2-earn-secondary-btn" id="v2-earn-back-btn" style="display:none;">${initEs ? 'CONFIGURAR' : 'CONFIGURE'}</button>
        <button type="button" class="v2-earn-secondary-btn" id="v2-earn-pace-btn" style="display:none;" aria-pressed="false" title="${initEs ? 'Velocidad del recorrido' : 'Path glide speed'}">CALM</button>
        <button type="button" class="v2-earn-primary-btn" id="v2-earn-start-btn">${initEs ? 'INICIAR' : 'START'}</button>
      </div>

      <div class="v2-earn-resize-e" data-rz="e" aria-hidden="true"></div>
      <div class="v2-earn-resize-s" data-rz="s" aria-hidden="true"></div>
      <div class="v2-earn-resize-se" data-rz="se" aria-hidden="true" title="${initEs ? 'Arrastra para redimensionar' : 'Drag to resize'}">
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
          <path d="M9 1L1 9M9 5L5 9" stroke="#8fa3ba" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
      </div>
    `;
    document.body.appendChild(earnWin);

    // Query DOM refs inside earnWin
    const elEarnBal = earnWin.querySelector('#v2-earn-bal');
    const elBetIn = earnWin.querySelector('#v2-earn-bet');
    const elTargetIn = earnWin.querySelector('#v2-earn-target');
    const elTriesIn = earnWin.querySelector('#v2-earn-attempts');
    const elMvMult = earnWin.querySelector('#v2-earn-mv-mult');
    const elMvProb = earnWin.querySelector('#v2-earn-mv-prob');
    const elMkCum = earnWin.querySelector('#v2-earn-mk-cum');
    const elMvCum = earnWin.querySelector('#v2-earn-mv-cum');
    const elSubMeta = earnWin.querySelector('#v2-earn-submeta');
    const elOddsTxt = earnWin.querySelector('#v2-earn-odds-txt');
    const elCostTxt = earnWin.querySelector('#v2-earn-cost-txt');
    const elLiveSummary = earnWin.querySelector('#v2-earn-live-summary');
    const elLiveStep = earnWin.querySelector('#v2-earn-live-step');
    const elStage = earnWin.querySelector('#v2-earn-stage');
    const elCanvas = earnWin.querySelector('#v2-earn-canvas');
    const elPathsHint = earnWin.querySelector('#v2-earn-paths-hint');
    const elRerollBtn = earnWin.querySelector('#v2-earn-reroll-paths');
    const elStartBtn = earnWin.querySelector('#v2-earn-start-btn');
    const elBackBtn = earnWin.querySelector('#v2-earn-back-btn');
    const elPaceBtn = earnWin.querySelector('#v2-earn-pace-btn');
    const elSizeBtn = earnWin.querySelector('#v2-earn-size-btn');
    const elCloseBtn = earnWin.querySelector('#v2-earn-close-btn');
    const elDragHandle = earnWin.querySelector('#v2-earn-drag-handle');
    const earnCtx = elCanvas.getContext('2d');

    // Sync live balance badge & currency prefix symbols
    function syncEarnBalance() {
      elEarnBal.textContent = fmtBalanceExact(engine.balance);
      const sym = getCurrSymbol();
      earnWin.querySelectorAll('.v2-earn-curr').forEach(el => {
        el.textContent = sym;
      });
    }
    if (typeof engine.onBalanceChange === 'function') {
      engine.onBalanceChange(() => syncEarnBalance());
    }

    // 8.3 Compute Exact Limbo Math (Full Micro-Unit Precision + Exact Binary RGS Tiers) & Sync Minimalist Readouts
    function getEarnMath() {
      const rawBet = parseFloat(elBetIn.value);
      const rawTarget = parseFloat(elTargetIn.value);
      const rawTries = parseFloat(elTriesIn.value);
      const bet = Number.isFinite(rawBet) && rawBet > 0
        ? Math.round(rawBet * 1e6) / 1e6
        : 0;
      const typedTargetWin = Number.isFinite(rawTarget) && rawTarget > 0
        ? Math.round(rawTarget * 1e6) / 1e6
        : 0;
      const attempts = Number.isFinite(rawTries)
        ? Math.max(1, Math.min(1000, Math.round(rawTries)))
        : 1;
      const minBetAllowed = Math.max(1e-6, Math.min(0.01, Number(getRgs()?.betConfig?.minBet) || 0.01));
      const rawMult = bet >= minBetAllowed && typedTargetWin > 0 ? typedTargetWin / bet : 0;
      const isLiveRgs = !!getRgs()?.session?.isLiveRGS;
      const validBet = bet >= minBetAllowed && bet <= engine.balance + 1e-9;
      const minAllowedMult = isLiveRgs ? EARN_RGS_TIERS[0].mult : EARN_MIN_MULT;
      const validMult = Number.isFinite(rawMult) && rawMult >= minAllowedMult - 1e-6 && rawMult <= EARN_MAX_MULT + 1e-6;

      let mult = rawMult;
      let targetWin = typedTargetWin;
      let rgsMode = null;
      let snapped = false;
      if (isLiveRgs && validMult) {
        const tier = pickNearestEarnTier(rawMult);
        mult = tier.mult;
        targetWin = Math.round(bet * tier.mult * 1e6) / 1e6;
        rgsMode = tier.mode;
        snapped = Math.abs(rawMult - tier.mult) > 0.01;
      }

      const winProb = validMult ? Math.min(0.9505, EARN_RTP / mult) : 0;
      const cumProb = validMult && winProb > 0 ? -Math.expm1(attempts * Math.log1p(-winProb)) : 0;
      const oddsOneIn = winProb > 0 ? 1 / winProb : Infinity;
      const maxCost = Math.round(bet * attempts * 1e6) / 1e6;
      const netFirstHit = Math.round((targetWin - bet) * 1e6) / 1e6;
      return {
        bet,
        targetWin,
        typedTargetWin,
        attempts,
        mult,
        rawMult,
        rgsMode,
        snapped,
        minAllowedMult,
        minBetAllowed,
        isLiveRgs,
        validBet,
        validMult,
        winProb,
        cumProb,
        oddsOneIn,
        maxCost,
        netFirstHit,
      };
    }

    function syncEarnReadout(rebuildPathsIfNeeded = false) {
      const es = isEs();
      const soc = isSocial();
      const m = getEarnMath();
      earnState.bet = m.bet;
      earnState.targetWin = m.targetWin;
      earnState.attempts = m.attempts;

      earnWin.querySelector('#v2-earn-lbl-bet').textContent = soc ? 'PLAY' : (es ? 'APUESTA' : 'BET');
      earnWin.querySelector('#v2-earn-lbl-target').textContent = es ? 'QUIERO GANAR' : 'TARGET WIN';
      earnWin.querySelector('#v2-earn-lbl-tries').textContent = es ? 'INTENTOS' : 'ATTEMPTS';
      earnWin.querySelector('#v2-earn-mk-mult').textContent = es ? 'MULTIPLICADOR' : 'MULTIPLIER';
      earnWin.querySelector('#v2-earn-mk-prob').textContent = es ? 'PROBABILIDAD' : 'WIN CHANCE';
      elMkCum.textContent = es
        ? (m.attempts === 1 ? 'EN 1 INTENTO' : `EN ${m.attempts} INTENTOS`)
        : (m.attempts === 1 ? 'IN 1 TRY' : `IN ${m.attempts} TRIES`);
      syncEarnBalance();

      elMvMult.textContent = m.mult > 0 ? fmtMult(m.mult) : '—';
      elMvProb.textContent = m.validMult ? fmtPct(m.winProb) : '—';
      elMvCum.textContent = m.validMult ? fmtPct(m.cumProb) : '—';

      // Highlight matching quick chips
      earnWin.querySelectorAll('[data-tries-set]').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.triesSet, 10) === m.attempts);
      });
      earnWin.querySelectorAll('[data-mult-set]').forEach(btn => {
        const presetM = parseFloat(btn.dataset.multSet);
        btn.classList.toggle('active', Math.abs(m.mult - presetM) < 0.02);
      });

      if (!m.validMult) {
        elSubMeta.classList.add('warn');
        elOddsTxt.textContent = es
          ? `Rango válido: ${m.minAllowedMult}× – 10,000×`
          : `Valid range: ${m.minAllowedMult}× – 10,000×`;
        elCostTxt.textContent = m.bet > 0
          ? `${fmtMoney(m.bet * m.minAllowedMult)} – ${fmtMoney(m.bet * EARN_MAX_MULT)}`
          : '';
      } else if (m.bet > engine.balance + 1e-9) {
        elSubMeta.classList.add('warn');
        elOddsTxt.textContent = soc
          ? 'Insufficient coins for this play'
          : (es ? 'Saldo insuficiente para esta apuesta' : 'Insufficient balance for bet');
        elCostTxt.textContent = `${es ? 'Saldo' : 'Balance'}: ${fmtBalanceExact(engine.balance)}`;
      } else {
        elSubMeta.classList.remove('warn');
        const oddsFmt = m.oddsOneIn >= 100
          ? Math.round(m.oddsOneIn).toLocaleString('en-US')
          : m.oddsOneIn.toFixed(2);
        elOddsTxt.textContent = es ? `1 en ${oddsFmt} / intento` : `1 in ${oddsFmt} / try`;
        elCostTxt.textContent = m.isLiveRgs
          ? `${es ? 'RGS Certificado' : 'Certified RGS'} (${fmtMult(m.mult)}) · ${soc ? 'Wins' : (es ? 'Premio' : 'Wins')} ${fmtMoney(m.targetWin)}`
          : (es
            ? `Máx. ${fmtMoney(m.maxCost)} · Neto +${fmtMoney(m.netFirstHit)}`
            : `Max ${fmtMoney(m.maxCost)} · Net +${fmtMoney(m.netFirstHit)}`);
      }

      const selCount = earnState.selectedMask.filter(Boolean).length;
      elPathsHint.textContent = es
        ? `${selCount} ${selCount === 1 ? 'camino seleccionado' : 'caminos seleccionados'} (clic para elegir)`
        : `${selCount} ${selCount === 1 ? 'path selected' : 'paths selected'} (click to toggle)`;
      elRerollBtn.textContent = es ? '↻ Rutas' : '↻ Paths';

      elLiveSummary.textContent = `${fmtMoney(m.bet)} → ${fmtMoney(m.targetWin)}  ·  ${fmtMult(m.mult)}  ·  ${m.validMult ? fmtPct(m.winProb) : '—'}`;

      const mainGameBusy =
        engine.state === 'PLAYING' ||
        engine.isWheelActive ||
        engine.isSlotActive ||
        renderer.isRouletteActive ||
        renderer.isSlotActive ||
        apState.running;

      if (!earnState.running) {
        elStartBtn.classList.remove('is-stop');
        elStartBtn.disabled = !m.validMult || !m.validBet || mainGameBusy;
        if (mainGameBusy) {
          elStartBtn.textContent = es ? 'VUELO ACTIVO EN CURSO' : 'MAIN ROUND ACTIVE';
        } else if (earnState.view === 'arena') {
          elStartBtn.textContent = es ? 'REPETIR' : 'PLAY AGAIN';
        } else {
          elStartBtn.textContent = es ? 'INICIAR' : 'START';
        }
      }

      if (rebuildPathsIfNeeded) {
        rebuildCandidatePolylines();
      }
      renderEarnCanvas();
    }

    // 8.4 Smooth Filleted Top-Down Path Network Generator (Shuffle Minimalist Geometry)
    function seededNoise(seed, idx) {
      const x = Math.sin(seed * 91.7 + idx * 37.3) * 43758.5453;
      return x - Math.floor(x);
    }

    function buildFilletedPolyline(pts, cornerRadius) {
      if (pts.length < 2) return { pts, cumLen: [0], totalLen: 0 };
      const dense = [{ x: pts[0].x, y: pts[0].y }];

      for (let i = 1; i < pts.length - 1; i++) {
        const pPrev = pts[i - 1];
        const pCurr = pts[i];
        const pNext = pts[i + 1];

        const dx1 = pCurr.x - pPrev.x;
        const dy1 = pCurr.y - pPrev.y;
        const len1 = Math.hypot(dx1, dy1) || 1;

        const dx2 = pNext.x - pCurr.x;
        const dy2 = pNext.y - pCurr.y;
        const len2 = Math.hypot(dx2, dy2) || 1;

        const r = Math.min(cornerRadius, len1 * 0.38, len2 * 0.38);
        const startCorner = {
          x: pCurr.x - (dx1 / len1) * r,
          y: pCurr.y - (dy1 / len1) * r,
        };
        const endCorner = {
          x: pCurr.x + (dx2 / len2) * r,
          y: pCurr.y + (dy2 / len2) * r,
        };

        const steps = 9;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const omt = 1 - t;
          dense.push({
            x: omt * omt * startCorner.x + 2 * omt * t * pCurr.x + t * t * endCorner.x,
            y: omt * omt * startCorner.y + 2 * omt * t * pCurr.y + t * t * endCorner.y,
          });
        }
      }

      dense.push({ x: pts[pts.length - 1].x, y: pts[pts.length - 1].y });

      const cumLen = new Float64Array(dense.length);
      let acc = 0;
      for (let i = 1; i < dense.length; i++) {
        acc += Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y);
        cumLen[i] = acc;
      }
      return { pts: dense, waypoints: pts, cumLen, totalLen: acc };
    }

    function samplePolyline(poly, frac01) {
      const pts = poly.pts;
      if (!pts || pts.length < 2 || poly.totalLen <= 0) {
        return { x: 0, y: 0, angle: -Math.PI / 2, segIdx: 0, segT: 0 };
      }
      const targetS = Math.max(0, Math.min(1, frac01)) * poly.totalLen;
      let lo = 0;
      let hi = poly.cumLen.length - 1;
      while (lo < hi - 1) {
        const mid = (lo + hi) >> 1;
        if (poly.cumLen[mid] <= targetS) lo = mid;
        else hi = mid;
      }
      const s0 = poly.cumLen[lo];
      const s1 = poly.cumLen[hi];
      const span = Math.max(1e-6, s1 - s0);
      const t = Math.max(0, Math.min(1, (targetS - s0) / span));
      const p0 = pts[lo];
      const p1 = pts[hi];
      const x = p0.x + (p1.x - p0.x) * t;
      const y = p0.y + (p1.y - p0.y) * t;

      // Smooth tangent lookahead (+/- 4px) to avoid micro corner jitter
      const eps = Math.min(7, poly.totalLen * 0.025);
      const aS = Math.max(0, targetS - eps);
      const bS = Math.min(poly.totalLen, targetS + eps);
      const ptAt = sVal => {
        let l = 0;
        let h = poly.cumLen.length - 1;
        while (l < h - 1) {
          const md = (l + h) >> 1;
          if (poly.cumLen[md] <= sVal) l = md;
          else h = md;
        }
        const u = (sVal - poly.cumLen[l]) / Math.max(1e-6, poly.cumLen[h] - poly.cumLen[l]);
        return {
          x: pts[l].x + (pts[h].x - pts[l].x) * u,
          y: pts[l].y + (pts[h].y - pts[l].y) * u,
        };
      };
      const pa = ptAt(aS);
      const pb = ptAt(bS);
      const angle = Math.atan2(pb.y - pa.y, pb.x - pa.x);

      return { x, y, angle, segIdx: lo, segT: t };
    }

    function rebuildCandidatePolylines() {
      const rect = elStage.getBoundingClientRect();
      const W = Math.max(110, rect.width || 400);
      const H = Math.max(84, rect.height || 260);
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);

      if (elCanvas.width !== Math.round(W * dpr) || elCanvas.height !== Math.round(H * dpr)) {
        elCanvas.width = Math.round(W * dpr);
        elCanvas.height = Math.round(H * dpr);
      }

      const m = Math.max(1.05, earnState.targetWin / Math.max(0.01, earnState.bet));
      const tiers = H < 155
        ? Math.max(3, Math.min(6, Math.round(2.8 + Math.log(m) * 0.45)))
        : Math.max(4, Math.min(9, Math.round(3.4 + Math.log(m) * 0.72)));

      const topY = H < 170 ? 22 : (earnState.view === 'arena' ? 42 : 34);
      const botY = H < 170 ? H - 18 : (earnState.view === 'arena' ? H - 34 : H - 38);
      const padX = Math.max(18, W * 0.13);
      const usableW = Math.max(54, W - padX * 2);
      const laneX = [0, 0.25, 0.5, 0.75, 1].map(u => padX + u * usableW);

      // 5 distinct graceful archetypes across the 5 top-down lanes
      const baseArchetypes = [
        [0, 0, 1, 0, 1, 1, 2, 1, 1], // Far-left calm arc
        [1, 1, 2, 1, 1, 2, 1, 2, 1], // Inner-left weave
        [2, 2, 1, 2, 3, 2, 2, 1, 2], // Central spine
        [3, 3, 2, 3, 3, 2, 3, 2, 3], // Inner-right weave
        [4, 4, 3, 4, 3, 3, 2, 3, 3], // Far-right calm arc
      ];

      const polylines = [];
      const cornerR = Math.min(24, (botY - topY) / (tiers * 2.1));

      for (let pIdx = 0; pIdx < 5; pIdx++) {
        const pts = [{ x: W * 0.5, y: botY }];
        let prevLane = 2;

        for (let step = 1; step < tiers; step++) {
          const v = step / tiers;
          const y = botY - v * (botY - topY);
          let targetLane = baseArchetypes[pIdx][(step - 1) % baseArchetypes[pIdx].length];

          // Subtle seeded organic variation while preserving path separation
          const jitter = seededNoise(earnState.pathSeed, pIdx * 31 + step * 7);
          if (earnState.pathSeed > 1 && jitter > 0.62) {
            targetLane = Math.max(0, Math.min(4, targetLane + (jitter > 0.81 ? 1 : -1)));
          }
          // Smooth max 1-lane lateral step near origin/goal so convergence is graceful
          if (step === 1 || step === tiers - 1) {
            targetLane = Math.max(1, Math.min(3, targetLane));
            if (pIdx === 0) targetLane = 1;
            if (pIdx === 4) targetLane = 3;
          }
          if (Math.abs(targetLane - prevLane) > 2) {
            targetLane = prevLane + Math.sign(targetLane - prevLane) * 2;
          }
          prevLane = targetLane;

          pts.push({ x: laneX[targetLane], y });
        }

        pts.push({ x: W * 0.5, y: topY });
        polylines.push(buildFilletedPolyline(pts, cornerR));
      }

      earnState.candidatePolylines = polylines;
    }

    // 8.5 Ultra-Minimalist Shuffle + Google-Maps-Arrow Vector Renderer (Zero Graphic Assets)
    function strokeFullPolyline(ctx, poly) {
      const pts = poly.pts;
      if (!pts || pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
    }

    function strokePartialPolyline(ctx, poly, frac01) {
      const pts = poly.pts;
      if (!pts || pts.length < 2 || frac01 <= 0.001) return null;
      const samp = samplePolyline(poly, frac01);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i <= samp.segIdx; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.lineTo(samp.x, samp.y);
      ctx.stroke();
      return samp;
    }

    function drawGoogleMapsArrow(ctx, x, y, angle, isGoalHit, pulsePhase) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      const mainFill = isGoalHit ? '#2dd4bf' : '#38bdf8';
      const lightFill = isGoalHit ? '#99f6e4' : '#7dd3fc';
      const haloRgb = isGoalHit ? '45, 212, 191' : '56, 189, 248';

      // 1. Soft breathing GPS location halo
      const haloR = 14.5 + Math.sin(pulsePhase) * 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${haloRgb}, 0.11)`;
      ctx.fill();

      // 2. Subtle forward heading beam cone
      const beamGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      beamGrad.addColorStop(0, `rgba(${haloRgb}, 0.18)`);
      beamGrad.addColorStop(1, `rgba(${haloRgb}, 0)`);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 26, -0.42, 0.42);
      ctx.closePath();
      ctx.fillStyle = beamGrad;
      ctx.fill();

      // 3. Iconic Google-Maps 2-tone notched navigation chevron
      // Left/upper lit facet
      ctx.beginPath();
      ctx.moveTo(10.2, 0);
      ctx.lineTo(-7.6, -7.0);
      ctx.lineTo(-3.6, 0);
      ctx.closePath();
      ctx.fillStyle = lightFill;
      ctx.fill();

      // Right/lower facet
      ctx.beginPath();
      ctx.moveTo(10.2, 0);
      ctx.lineTo(-3.6, 0);
      ctx.lineTo(-7.6, 7.0);
      ctx.closePath();
      ctx.fillStyle = mainFill;
      ctx.fill();

      // Crisp vector border
      ctx.beginPath();
      ctx.moveTo(10.2, 0);
      ctx.lineTo(-7.6, -7.0);
      ctx.lineTo(-3.6, 0);
      ctx.lineTo(-7.6, 7.0);
      ctx.closePath();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = '#f8fafc';
      ctx.stroke();

      ctx.restore();
    }

    function renderEarnCanvas(nowMs) {
      if (!earnState.open) return;
      const now = nowMs || performance.now();
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      const W = elCanvas.width / dpr;
      const H = elCanvas.height / dpr;
      if (W <= 10 || H <= 10) return;

      if (earnState.candidatePolylines.length !== 5) {
        rebuildCandidatePolylines();
      }

      const ctx = earnCtx;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const polylines = earnState.candidatePolylines;
      if (!polylines.length) {
        ctx.restore();
        return;
      }

      const startPt = polylines[0].pts[0];
      const goalPt = polylines[0].pts[polylines[0].pts.length - 1];
      const isWinState = earnState.lastResult === 'win' && !earnState.running;

      // 1. Draw Paths (In CONFIG: faint unselected + clean selected; In ARENA: ONLY selected paths!)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 0; i < polylines.length; i++) {
        const isSelected = earnState.selectedMask[i];
        if (!isSelected) {
          if (earnState.view === 'config') {
            ctx.save();
            ctx.setLineDash([3, 5]);
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
            ctx.lineWidth = 1.1;
            strokeFullPolyline(ctx, polylines[i]);
            ctx.restore();
          }
          continue;
        }

        const isActive = i === earnState.activePathIdx;
        ctx.strokeStyle = isActive
          ? 'rgba(148, 163, 184, 0.25)'
          : (earnState.view === 'config' ? 'rgba(148, 163, 184, 0.30)' : 'rgba(148, 163, 184, 0.16)');
        ctx.lineWidth = isActive ? 1.8 : 1.45;
        strokeFullPolyline(ctx, polylines[i]);
      }

      // 2. Draw Active Traversed Trail & Arrow Position
      let arrowX = startPt.x;
      let arrowY = startPt.y;
      let arrowTheta = -Math.PI / 2;

      if (earnState.activePathIdx >= 0 && polylines[earnState.activePathIdx]) {
        const activePoly = polylines[earnState.activePathIdx];
        if (earnState.arrowProgress > 0.001) {
          ctx.strokeStyle = isWinState ? '#2dd4bf' : '#38bdf8';
          ctx.lineWidth = 2.25;
          const samp = strokePartialPolyline(ctx, activePoly, earnState.arrowProgress);
          if (samp) {
            arrowX = samp.x;
            arrowY = samp.y;
            arrowTheta = samp.angle;
          }
        }
      }

      // 3. Origin Marker (quiet minimalist dot)
      ctx.beginPath();
      ctx.arc(startPt.x, startPt.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.42)';
      ctx.fill();

      // 4. Target Goal Marker & Minimalist Payout Label at Top
      if (isWinState && earnState.goalPulseStart > 0) {
        const elapsedWin = Math.min(1, (now - earnState.goalPulseStart) / 1100);
        if (elapsedWin < 1) {
          const ringR = 7 + elapsedWin * 30;
          ctx.beginPath();
          ctx.arc(goalPt.x, goalPt.y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(45, 212, 191, ${(1 - elapsedWin) * 0.55})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(goalPt.x, goalPt.y, isWinState ? 5.5 : 4.2, 0, Math.PI * 2);
      ctx.fillStyle = isWinState ? '#2dd4bf' : '#0f172a';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = isWinState ? '#99f6e4' : 'rgba(148, 163, 184, 0.55)';
      ctx.stroke();

      // Quiet Goal Amount Label above Goal Point
      ctx.font = '600 11px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = isWinState ? '#5eead4' : 'rgba(226, 232, 240, 0.78)';
      const goalLabel = isWinState
        ? `+${fmtMoneyExact(earnState.lastWinAmount)}`
        : fmtMoney(earnState.targetWin);
      ctx.fillText(goalLabel, goalPt.x, goalPt.y - 10);

      // 5. Google-Maps Navigation Arrow
      drawGoogleMapsArrow(ctx, arrowX, arrowY, arrowTheta, isWinState, now * 0.0032);

      ctx.restore();
    }

    // Battery-friendly idle breathing loop (30 FPS throttle, pauses when hidden or prefers-reduced-motion)
    function ensureIdleCanvasLoop() {
      if (earnState.rafId || !earnState.open || earnState.running) return;
      if (prefersReducedMotion()) {
        renderEarnCanvas(performance.now());
        return;
      }
      let lastIdleDraw = -9999;
      const tick = now => {
        if (!earnState.open || earnState.running || document.hidden) {
          earnState.rafId = null;
          return;
        }
        if (now - lastIdleDraw >= 32) {
          lastIdleDraw = now;
          renderEarnCanvas(now);
        }
        earnState.rafId = requestAnimationFrame(tick);
      };
      earnState.rafId = requestAnimationFrame(tick);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && earnState.open && !earnState.running) {
        ensureIdleCanvasLoop();
      }
    });

    // 8.6 Click on Canvas in CONFIG view to Toggle/Select Candidate Paths
    elCanvas.addEventListener('click', e => {
      if (earnState.view !== 'config' || earnState.running) return;
      const rect = elCanvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      let bestIdx = -1;
      let bestDist = (window.innerWidth <= 768) ? 38 : 26; // wider finger tap tolerance on mobile touchscreens
      for (let i = 0; i < earnState.candidatePolylines.length; i++) {
        const pts = earnState.candidatePolylines[i].pts;
        for (let k = 2; k < pts.length - 2; k += 2) {
          const d = Math.hypot(pts[k].x - mx, pts[k].y - my);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
      }
      if (bestIdx >= 0) {
        const currentlyOn = earnState.selectedMask[bestIdx];
        const totalOn = earnState.selectedMask.filter(Boolean).length;
        if (currentlyOn && totalOn <= 1) {
          earnAudio.lockedThud();
          return; // Always keep at least 1 selected path
        }
        earnState.selectedMask[bestIdx] = !currentlyOn;
        earnAudio.pathToggle(earnState.selectedMask[bestIdx]);
        syncEarnReadout(false);
      } else {
        earnAudio.focusTick(0.96);
      }
    });

    elRerollBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (earnState.running) return;
      earnAudio.diceReroll();
      earnState.pathSeed += 1;
      rebuildCandidatePolylines();
      renderEarnCanvas();
    });

    // 8.7 Serene Attempt Execution Loop (Certified 96% RTP + Serialized Exact-Target Stake RGS Settlement)
    let earnRgsPendingEnd = false;
    let earnRgsEndPromise = Promise.resolve();
    let earnRgsPostBetBal = null;
    let earnRunToken = 0;

    function finalizeEarnRgsIfPending(isWinSettlement = false) {
      if (!earnRgsPendingEnd) return earnRgsEndPromise;
      earnRgsPendingEnd = false;
      const postBalSnap = earnRgsPostBetBal;
      earnRgsPostBetBal = null;
      const rgs = getRgs();
      if (rgs && rgs.session?.isLiveRGS && typeof rgs.endRound === 'function') {
        const p = Promise.resolve(rgs.endRound()).then(endRes => {
          if (endRes && typeof endRes.balance === 'number') {
            engine.setBalance(endRes.balance);
            if (isWinSettlement && typeof postBalSnap === 'number') {
              const serverDelta = Math.round((endRes.balance - postBalSnap) * 100) / 100;
              if (serverDelta > 0) {
                earnState.lastWinAmount = serverDelta;
              }
            }
            if (controls.updateUI) controls.updateUI();
            syncEarnBalance();
            renderEarnCanvas();
          }
        }).catch(() => {});
        earnRgsEndPromise = p;
        return p;
      }
      return earnRgsEndPromise;
    }

    function stopEarnRun(reason = 'stopped') {
      earnRunToken += 1;
      earnState.running = false;
      finalizeEarnRgsIfPending();
      if (earnState.stepTimerId) {
        clearTimeout(earnState.stepTimerId);
        earnState.stepTimerId = null;
      }
      if (earnState.rafId) {
        cancelAnimationFrame(earnState.rafId);
        earnState.rafId = null;
      }
      earnWin.classList.remove('is-running');
      if (reason) earnState.lastResult = reason;

      const es = isEs();
      elStartBtn.classList.remove('is-stop');
      elStartBtn.disabled = false;
      elStartBtn.textContent = es ? 'REPETIR' : 'PLAY AGAIN';
      elBackBtn.style.display = 'inline-flex';
      elBackBtn.textContent = es ? 'CONFIGURAR' : 'CONFIGURE';
      elPaceBtn.style.display = 'none';

      if (reason === 'win') {
        elLiveStep.textContent = es
          ? `Logrado en ${earnState.currentAttempt}/${earnState.attempts}`
          : `Reached in ${earnState.currentAttempt}/${earnState.attempts}`;
        elLiveStep.style.color = '#2dd4bf';
      } else if (reason === 'no_funds') {
        elLiveStep.textContent = es ? 'Saldo insuficiente' : 'Insufficient balance';
        elLiveStep.style.color = '#eab308';
      } else {
        elLiveStep.textContent = `${earnState.currentAttempt} / ${earnState.attempts}`;
        elLiveStep.style.color = '#94a3b8';
      }

      ensureIdleCanvasLoop();
    }

    function startEarnRun() {
      if (earnState.running) return;
      const m = getEarnMath();
      if (!m.validMult || m.bet < m.minBetAllowed || engine.balance + 1e-9 < m.bet) {
        syncEarnReadout(false);
        return;
      }
      if (
        engine.state === 'PLAYING' ||
        engine.isWheelActive ||
        engine.isSlotActive ||
        renderer.isRouletteActive ||
        renderer.isSlotActive ||
        apState.running
      ) {
        return;
      }

      if (earnState.rafId) {
        cancelAnimationFrame(earnState.rafId);
        earnState.rafId = null;
      }

      // Switch smoothly into pure ultra-minimalist Vista Cenital
      earnRunToken += 1;
      const myRunToken = earnRunToken;
      earnState.view = 'arena';
      earnState.running = true;
      earnState.currentAttempt = 0;
      earnState.lastResult = null;
      earnState.lastWinAmount = 0;
      earnState.activePathIdx = -1;
      earnState.arrowProgress = 0;

      earnWin.classList.add('view-arena', 'is-running');
      elLiveStep.style.color = '#94a3b8';

      const es = isEs();
      elBackBtn.style.display = 'none';
      elPaceBtn.style.display = 'inline-flex';
      elPaceBtn.textContent = earnState.pace === 'flow' ? 'FLOW' : 'CALM';
      elPaceBtn.setAttribute('aria-pressed', earnState.pace === 'flow' ? 'true' : 'false');
      elStartBtn.classList.add('is-stop');
      elStartBtn.disabled = false;
      elStartBtn.textContent = es ? 'DETENER' : 'STOP';

      // Wait one frame for arena layout expansion + 55ms breath so primaryClick & arrowDepart both sound distinct
      requestAnimationFrame(() => {
        if (!earnState.running || earnRunToken !== myRunToken) return;
        rebuildCandidatePolylines();
        renderEarnCanvas();
        earnState.stepTimerId = setTimeout(() => {
          earnState.stepTimerId = null;
          if (earnState.running && earnRunToken === myRunToken) runNextEarnAttempt();
        }, 55);
      });
    }

    function executeEarnGlide(m, isWin, payoutAmount, targetProgress, chosenPath, isLiveRgsRound, myRunToken) {
      if (!earnState.running || earnRunToken !== myRunToken) {
        if (isLiveRgsRound) finalizeEarnRgsIfPending();
        return;
      }
      earnState.activePathIdx = chosenPath;
      earnState.arrowProgress = 0;
      earnAudio.arrowDepart();

      const soundSteps = 16;
      let lastSoundStep = 0;
      let lastWaypointMs = -9999;

      const baseMs = earnState.pace === 'flow'
        ? 320 + 360 * targetProgress
        : 760 + 780 * targetProgress;
      const tStart = performance.now();

      const animateStep = now => {
        if (!earnState.running || earnRunToken !== myRunToken) return;
        const rawT = Math.min(1, (now - tStart) / baseMs);
        // Smooth cruise + feather-gentle ease-out deceleration
        const eased = isWin
          ? (rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2)
          : 1 - Math.pow(1 - rawT, 2.35);

        earnState.arrowProgress = targetProgress * eased;

        // Trigger ascending ASMR crystal-kalimba droplets smoothly along every glide (even short ones)!
        const curStep = Math.min(soundSteps - 1, Math.floor((earnState.arrowProgress + 0.03) * soundSteps));
        if (curStep > lastSoundStep && earnState.arrowProgress >= 0.038 && now - lastWaypointMs >= 36) {
          lastSoundStep = curStep;
          lastWaypointMs = now;
          earnAudio.waypointNote(curStep, soundSteps, earnState.arrowProgress);
        }

        renderEarnCanvas(now);

        if (rawT < 1) {
          earnState.rafId = requestAnimationFrame(animateStep);
          return;
        }

        earnState.rafId = null;
        earnState.arrowProgress = targetProgress;

        if (isWin) {
          earnState.lastWinAmount = payoutAmount;
          earnState.lastResult = 'win';
          earnState.goalPulseStart = performance.now();
          earnAudio.goalWin(payoutAmount / Math.max(0.01, m.bet));
          if (isLiveRgsRound) {
            finalizeEarnRgsIfPending(true);
          } else {
            engine.setBalance(Math.round((engine.balance + payoutAmount) * 1e6) / 1e6);
          }
          if (controls.updateUI) controls.updateUI();
          syncEarnBalance();
          stopEarnRun('win');
          return;
        }

        earnAudio.softSettle(targetProgress);

        // Calm breath pause before next attempt (in Live RGS, serialize endRound BEFORE next playBet to prevent ERR_ACTIVE_ROUND)
        const pauseMs = earnState.pace === 'flow' ? 140 : 280;
        if (earnState.currentAttempt >= m.attempts) {
          if (isLiveRgsRound) finalizeEarnRgsIfPending();
          stopEarnRun('done');
        } else if (isLiveRgsRound) {
          const endP = finalizeEarnRgsIfPending();
          const pauseP = new Promise(resolve => {
            earnState.stepTimerId = setTimeout(() => {
              earnState.stepTimerId = null;
              resolve();
            }, pauseMs);
          });
          Promise.all([endP, pauseP]).then(() => {
            if (earnState.running && earnRunToken === myRunToken) {
              runNextEarnAttempt();
            }
          });
        } else {
          earnState.stepTimerId = setTimeout(runNextEarnAttempt, pauseMs);
        }
      };

      earnState.rafId = requestAnimationFrame(animateStep);
    }

    function runNextEarnAttempt() {
      if (!earnState.running) return;
      const myRunToken = earnRunToken;

      const m = getEarnMath();
      if (earnState.currentAttempt >= m.attempts) {
        stopEarnRun('done');
        return;
      }
      if (engine.balance + 1e-6 < m.bet) {
        stopEarnRun('no_funds');
        return;
      }

      // Pick randomly among the selected possible paths
      const selectedIndices = [];
      for (let i = 0; i < earnState.selectedMask.length; i++) {
        if (earnState.selectedMask[i]) selectedIndices.push(i);
      }
      const fallbackPath = selectedIndices[Math.floor(Math.random() * selectedIndices.length)] ?? 2;

      // LIVE STAKE RGS MODE: Strictly serialized /wallet/play (exact binary mode e.g. 'earn_1000x') -> /wallet/end-round!
      if (m.isLiveRgs) {
        const rgs = getRgs();
        if (!rgs || typeof rgs.playBet !== 'function' || !m.rgsMode) {
          stopEarnRun('stopped');
          return;
        }
        earnRgsEndPromise.then(() => {
          if (!earnState.running || earnRunToken !== myRunToken) return;
          if (engine.balance + 1e-6 < m.bet) {
            stopEarnRun('no_funds');
            return;
          }
          earnState.currentAttempt += 1;
          elLiveStep.textContent = `${earnState.currentAttempt} / ${m.attempts}`;
          rgs.playBet(m.bet, m.rgsMode).then(res => {
            if (!earnState.running || earnRunToken !== myRunToken) {
              if (res && res.success) {
                earnRgsPendingEnd = true;
                finalizeEarnRgsIfPending(false);
              }
              return;
            }
            if (!res || !res.success) {
              stopEarnRun('stopped');
              return;
            }
            earnRgsPendingEnd = true;
            if (typeof res.balance === 'number') {
              earnRgsPostBetBal = res.balance;
              engine.setBalance(res.balance);
              if (controls.updateUI) controls.updateUI();
              syncEarnBalance();
            } else {
              earnRgsPostBetBal = engine.balance;
            }
            const winEv = Array.isArray(res.state) ? res.state.find(ev => ev && ev.type === 'earn_goal_win') : null;
            const rawPayoutMult = Math.max(0, Number(res.payoutMultiplier) || 0);
            let exactMultX = 0;
            if (winEv && Number.isFinite(Number(winEv.targetMultiplier)) && Number(winEv.targetMultiplier) > 0) {
              exactMultX = Number(winEv.targetMultiplier);
            } else if (rawPayoutMult > 0) {
              // Normalize Stake Engine integer hundredths (100000 = 1000x) AND defend against float proxies (1000 = 1000x)
              const asCentsX = rawPayoutMult / 100;
              exactMultX = Math.abs(rawPayoutMult - m.mult) < Math.abs(asCentsX - m.mult) ? rawPayoutMult : asCentsX;
            }
            const isWin = exactMultX > 0;
            const payoutAmount = isWin ? Math.round(m.bet * exactMultX * 1e6) / 1e6 : 0;
            const glideEv = Array.isArray(res.state) ? res.state.find(ev => ev && ev.type === 'earn_path_glide') : null;
            const chosenPath = (glideEv && Number.isInteger(glideEv.pathIndex) && earnState.selectedMask[glideEv.pathIndex])
              ? glideEv.pathIndex
              : fallbackPath;
            const targetProgress = isWin
              ? 1.0
              : Math.max(0.10, Math.min(0.95, Number(glideEv?.stopProgress) || (0.14 + 0.72 * Math.random())));
            executeEarnGlide(m, isWin, payoutAmount, targetProgress, chosenPath, true, myRunToken);
          }).catch(() => {
            if (earnRunToken === myRunToken) stopEarnRun('stopped');
          });
        });
        return;
      }

      // SANDBOX / DEMO MODE: Exact micro-unit debit + 53-bit Crypto RNG (Certified 96.00% RTP)
      earnState.currentAttempt += 1;
      engine.setBalance(Math.round((engine.balance - m.bet) * 1e6) / 1e6);
      if (controls.updateUI) controls.updateUI();
      syncEarnBalance();
      elLiveStep.textContent = `${earnState.currentAttempt} / ${m.attempts}`;

      const u = drawUniform53();
      const winProb = EARN_RTP / m.mult;
      const isWin = u <= winProb;
      const mHit = EARN_RTP / u;

      let targetProgress = 1.0;
      if (!isWin) {
        if (mHit <= 1) {
          targetProgress = 0.10 + 0.14 * Math.max(0, Math.min(1, mHit));
        } else {
          const logR = Math.log(mHit) / Math.max(0.04, Math.log(m.mult));
          targetProgress = Math.min(0.95, 0.24 + 0.70 * Math.max(0, Math.min(1, logR)));
        }
      }
      const payoutAmount = Math.round(m.targetWin * 1e6) / 1e6;
      executeEarnGlide(m, isWin, payoutAmount, targetProgress, fallbackPath, false, myRunToken);
    }

    // 8.7B Dedicated Replay Mode Driver for all 14 earn_* modes (Popout S & Desktop ready!)
    window.__edReplayEarn = opts => new Promise(resolve => {
      const bet = Math.max(1e-6, Number(opts?.bet) || 1);
      const tMult = Math.max(1.5, Number(opts?.targetMult) || 10);
      const payoutMult = Math.max(0, Number(opts?.payoutMult) || 0);
      const totalWin = Number.isFinite(Number(opts?.totalWin)) ? Number(opts.totalWin) : Math.round(bet * payoutMult * 1e6) / 1e6;
      const hitGoal = !!opts?.hitGoal || payoutMult > 0;
      const targetProgress = hitGoal ? 1.0 : Math.max(0.14, Math.min(0.92, Number(opts?.stopProgress) || 0.62));
      const chosenPath = Number.isInteger(opts?.pathIndex) ? Math.max(0, Math.min(4, opts.pathIndex)) : 2;

      earnState.open = true;
      earnState.view = 'arena';
      earnState.running = false;
      earnState.bet = bet;
      earnState.targetWin = Math.round(bet * tMult * 1e6) / 1e6;
      earnState.attempts = 1;
      earnState.currentAttempt = 1;
      earnState.lastResult = null;
      earnState.lastWinAmount = hitGoal ? totalWin : 0;
      earnState.activePathIdx = chosenPath;
      earnState.arrowProgress = 0;
      earnState.selectedMask = [true, false, true, false, true];
      earnState.selectedMask[chosenPath] = true;

      earnWin.classList.add('is-open', 'view-arena', 'is-replay-arena');
      const { vw, vh } = getViewportSize();
      const isMini = vh <= 320 && vw > vh;
      const topPad = isMini ? 28 : 54;
      const botPad = isMini ? 44 : 88;
      const w = isMini ? Math.min(vw - 16, 360) : Math.min(420, vw - 24);
      const h = Math.max(118, Math.min(380, vh - topPad - botPad));
      earnWin.style.width = `${Math.round(w)}px`;
      earnWin.style.height = `${Math.round(h)}px`;
      earnWin.style.left = `${Math.max(6, Math.round((vw - w) * 0.5))}px`;
      earnWin.style.top = `${topPad}px`;
      elEarnBal.style.display = 'none';
      elSizeBtn.style.display = 'none';
      elCloseBtn.style.display = 'none';
      elLiveSummary.textContent = `${fmtMoney(bet)} → ${fmtMoney(earnState.targetWin)} · ${fmtMult(tMult)}`;
      elLiveStep.textContent = isEs() ? 'REPLAY 1 / 1' : 'REPLAY 1 / 1';
      elLiveStep.style.color = '#38bdf8';

      requestAnimationFrame(() => {
        rebuildCandidatePolylines();
        renderEarnCanvas();
        earnAudio.arrowDepart();
        const dur = isMini ? 880 : 1050;
        const t0 = performance.now();
        const step = now => {
          const rawT = Math.min(1, (now - t0) / dur);
          const eased = hitGoal
            ? (rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2)
            : 1 - Math.pow(1 - rawT, 2.35);
          earnState.arrowProgress = targetProgress * eased;
          renderEarnCanvas(now);
          if (rawT < 1) {
            earnState.rafId = requestAnimationFrame(step);
            return;
          }
          earnState.rafId = null;
          earnState.arrowProgress = targetProgress;
          if (hitGoal) {
            earnState.lastResult = 'win';
            earnState.lastWinAmount = totalWin;
            earnState.goalPulseStart = performance.now();
            elLiveStep.textContent = `+${fmtMoney(totalWin)}`;
            elLiveStep.style.color = '#2dd4bf';
            earnAudio.goalWin(tMult);
          } else {
            earnState.lastResult = 'done';
            elLiveStep.textContent = fmtMoney(0);
            elLiveStep.style.color = '#94a3b8';
            earnAudio.softSettle(targetProgress);
          }
          renderEarnCanvas(performance.now());
          setTimeout(() => {
            earnWin.classList.remove('is-open', 'view-arena', 'is-replay-arena');
            earnState.open = false;
            resolve();
          }, 950);
        };
        earnState.rafId = requestAnimationFrame(step);
      });
    });

    // 8.8 Window Open/Close, Dragging & Smooth Resizing (Mobile + Desktop Viewport Aware)
    function getViewportSize() {
      const vv = window.visualViewport;
      return {
        vw: Math.round(vv?.width || window.innerWidth || 390),
        vh: Math.round(vv?.height || window.innerHeight || 780),
      };
    }

    function centerEarnWindowIfNeeded() {
      const { vw, vh } = getViewportSize();
      const isMiniPopout = vh <= 320 && vw > vh;
      const isLandscapeCompact = vh <= 600 && vw >= 560 && vw > vh;
      const pad = isMiniPopout ? 4 : (vw <= 480 || vh <= 520 ? 6 : 10);
      let w;
      let h;
      if (isMiniPopout) {
        w = vw - pad * 2;
        h = vh - pad * 2;
      } else if (isLandscapeCompact) {
        w = Math.min(650, vw - pad * 2);
        h = Math.min(460, vh - pad * 2);
      } else if (vw <= 520) {
        w = vw - pad * 2;
        h = Math.min(540, vh - Math.max(14, pad * 2 + 4));
      } else {
        w = Math.min(448, vw - 24);
        h = Math.min(556, vh - 24);
      }
      earnWin.style.width = `${Math.round(w)}px`;
      earnWin.style.height = `${Math.round(h)}px`;
      earnWin.style.left = `${Math.max(pad, Math.round((vw - w) * 0.5))}px`;
      earnWin.style.top = `${Math.max(pad, Math.round((vh - h) * 0.5))}px`;
      earnState.positionedOnce = true;
    }

    function clampEarnWindowToViewport() {
      if (!earnState.positionedOnce) return;
      const { vw, vh } = getViewportSize();
      const isMiniPopout = vh <= 320 && vw > vh;
      const isLandscapeCompact = vh <= 600 && vw >= 560 && vw > vh;
      const pad = isMiniPopout ? 4 : (vw <= 480 || vh <= 520 ? 6 : 10);
      if (isMiniPopout) {
        earnWin.style.width = `${vw - pad * 2}px`;
        earnWin.style.height = `${vh - pad * 2}px`;
        earnWin.style.left = `${pad}px`;
        earnWin.style.top = `${pad}px`;
        return;
      }
      const rect = earnWin.getBoundingClientRect();
      const minW = Math.min(isLandscapeCompact ? 520 : 304, vw - pad * 2);
      const minH = Math.min(vh <= 520 ? 200 : 360, vh - pad * 2);
      let targetW = rect.width || (isLandscapeCompact ? 640 : 448);
      if (isLandscapeCompact && targetW < 540) targetW = Math.min(640, vw - pad * 2);
      const w = vw <= 480
        ? vw - pad * 2
        : Math.max(minW, Math.min(targetW, vw - pad * 2));
      const h = vw <= 480
        ? Math.min(540, vh - pad * 2)
        : Math.max(minH, Math.min(rect.height || (isLandscapeCompact ? 450 : 520), vh - pad * 2));
      const l = vw <= 480
        ? pad
        : Math.max(pad, Math.min(vw - w - pad, rect.left));
      const t = Math.max(pad, Math.min(vh - h - pad, rect.top));
      earnWin.style.width = `${Math.round(w)}px`;
      earnWin.style.height = `${Math.round(h)}px`;
      earnWin.style.left = `${Math.round(l)}px`;
      earnWin.style.top = `${Math.round(t)}px`;
    }

    function openEarnWindow() {
      if (earnState.open) return;
      if (controls.isModalOpen && controls.isModalOpen()) return;
      if (apState.panelOpen) toggleAdvancedPanel(false);
      earnState.open = true;
      earnAudio.setSanctuaryDuck(true);
      earnAudio.portalToggle(true);
      if (!earnState.positionedOnce) {
        centerEarnWindowIfNeeded();
      }
      earnWin.classList.add('is-open');
      earnTriggerBtn.classList.add('is-open');
      earnTriggerBtn.setAttribute('aria-expanded', 'true');
      syncEarnBalance();
      clampEarnWindowToViewport();
      requestAnimationFrame(() => {
        syncEarnReadout(true);
        ensureIdleCanvasLoop();
        elCloseBtn.focus?.();
      });
    }

    function closeEarnWindow(restoreFocus = true) {
      if (!earnState.open) return;
      if (earnState.running) {
        stopEarnRun('stopped');
      }
      earnState.open = false;
      earnAudio.portalToggle(false);
      earnAudio.setSanctuaryDuck(false);
      if (earnState.rafId) {
        cancelAnimationFrame(earnState.rafId);
        earnState.rafId = null;
      }
      earnWin.classList.remove('is-open');
      earnTriggerBtn.classList.remove('is-open');
      earnTriggerBtn.setAttribute('aria-expanded', 'false');
      if (restoreFocus) {
        earnTriggerBtn.focus?.();
      }
    }

    function toggleEarnWindow(force) {
      const next = typeof force === 'boolean' ? force : !earnState.open;
      if (next) openEarnWindow();
      else closeEarnWindow();
    }

    earnTriggerBtn.addEventListener('click', e => {
      e.stopPropagation();
      toggleEarnWindow();
    });

    elCloseBtn.addEventListener('click', e => {
      e.stopPropagation();
      closeEarnWindow();
    });

    // 1-Click Size Cycle Button (Compact -> Standard -> Spacious, mobile-adaptive)
    const SIZE_PRESETS = [
      { w: 376, h: 468 },
      { w: 448, h: 556 },
      { w: 590, h: 668 },
    ];
    elSizeBtn.addEventListener('click', e => {
      e.stopPropagation();
      earnState.sizePresetIdx = (earnState.sizePresetIdx + 1) % SIZE_PRESETS.length;
      earnAudio.uiTap(0.96 + earnState.sizePresetIdx * 0.10);
      const { vw, vh } = getViewportSize();
      const pad = vw <= 480 ? 8 : 10;
      const rect = earnWin.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      let w;
      let h;
      if (vw <= 520) {
        w = vw - pad * 2;
        const mobileHeights = [
          Math.min(430, vh - pad * 2),
          Math.min(535, vh - pad * 2),
          Math.min(660, vh - pad * 2),
        ];
        h = Math.max(Math.min(360, vh - pad * 2), mobileHeights[earnState.sizePresetIdx]);
      } else {
        const preset = SIZE_PRESETS[earnState.sizePresetIdx];
        w = Math.min(preset.w, vw - pad * 2);
        h = Math.min(preset.h, vh - pad * 2);
      }
      earnWin.style.width = `${Math.round(w)}px`;
      earnWin.style.height = `${Math.round(h)}px`;
      earnWin.style.left = `${Math.max(pad, Math.min(vw - w - pad, Math.round(cx - w * 0.5)))}px`;
      earnWin.style.top = `${Math.max(pad, Math.min(vh - h - pad, Math.round(cy - h * 0.5)))}px`;
      rebuildCandidatePolylines();
      renderEarnCanvas();
    });

    // Smooth Header Dragging
    let dragCtx = null;
    elDragHandle.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const rect = earnWin.getBoundingClientRect();
      dragCtx = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origL: rect.left,
        origT: rect.top,
        w: rect.width,
        h: rect.height,
      };
      elDragHandle.setPointerCapture(e.pointerId);
    });
    elDragHandle.addEventListener('pointermove', e => {
      if (!dragCtx || e.pointerId !== dragCtx.id) return;
      const nl = Math.max(8, Math.min(window.innerWidth - dragCtx.w - 8, dragCtx.origL + (e.clientX - dragCtx.startX)));
      const nt = Math.max(8, Math.min(window.innerHeight - dragCtx.h - 8, dragCtx.origT + (e.clientY - dragCtx.startY)));
      earnWin.style.left = `${Math.round(nl)}px`;
      earnWin.style.top = `${Math.round(nt)}px`;
    });
    const endHeaderDrag = e => {
      if (dragCtx && e.pointerId === dragCtx.id) dragCtx = null;
    };
    elDragHandle.addEventListener('pointerup', endHeaderDrag);
    elDragHandle.addEventListener('pointercancel', endHeaderDrag);

    // Smooth Corner & Edge Pointer Resizing
    let rzCtx = null;
    earnWin.querySelectorAll('[data-rz]').forEach(handle => {
      handle.addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
        const rect = earnWin.getBoundingClientRect();
        rzCtx = {
          id: e.pointerId,
          dir: handle.dataset.rz,
          startX: e.clientX,
          startY: e.clientY,
          origW: rect.width,
          origH: rect.height,
          left: rect.left,
          top: rect.top,
        };
        handle.setPointerCapture(e.pointerId);
      });
      handle.addEventListener('pointermove', e => {
        if (!rzCtx || e.pointerId !== rzCtx.id) return;
        const { vw, vh } = getViewportSize();
        const pad = vh <= 320 ? 4 : (vw <= 480 ? 6 : 10);
        const minW = Math.min(304, vw - pad * 2);
        const minH = Math.min(vh <= 320 ? 190 : 320, vh - pad * 2);
        const maxW = Math.min(780, vw - rzCtx.left - pad);
        const maxH = Math.min(760, vh - rzCtx.top - pad);
        if (rzCtx.dir === 'e' || rzCtx.dir === 'se') {
          const nw = Math.max(minW, Math.min(maxW, rzCtx.origW + (e.clientX - rzCtx.startX)));
          earnWin.style.width = `${Math.round(nw)}px`;
        }
        if (rzCtx.dir === 's' || rzCtx.dir === 'se') {
          const nh = Math.max(minH, Math.min(maxH, rzCtx.origH + (e.clientY - rzCtx.startY)));
          earnWin.style.height = `${Math.round(nh)}px`;
        }
      });
      const endRz = e => {
        if (rzCtx && e.pointerId === rzCtx.id) rzCtx = null;
      };
      handle.addEventListener('pointerup', endRz);
      handle.addEventListener('pointercancel', endRz);
    });

    // ResizeObserver keeps top-down vector canvas razor-sharp during live resize
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => {
        if (!earnState.open) return;
        rebuildCandidatePolylines();
        renderEarnCanvas();
      }).observe(elStage);
    }
    const handleViewportChange = () => {
      if (renderer && typeof renderer.setupDPI === 'function') {
        renderer.setupDPI();
      }
      if (earnState.open) {
        clampEarnWindowToViewport();
        rebuildCandidatePolylines();
        renderEarnCanvas();
      }
    };
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('orientationchange', () => setTimeout(handleViewportChange, 90));
    if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
      window.visualViewport.addEventListener('resize', handleViewportChange);
    }

    // 8.9 Wire Inputs, Quick Chips & Action Buttons
    let lastEarnKeyTickMs = -9999;
    function playEarnInputTick(pitch = 1.05) {
      const now = performance.now();
      if (now - lastEarnKeyTickMs >= 42) {
        lastEarnKeyTickMs = now;
        earnAudio.focusTick(pitch);
      }
    }

    elBetIn.addEventListener('input', () => {
      playEarnInputTick(1.02);
      syncEarnReadout(true);
    });
    elBetIn.addEventListener('blur', () => {
      const v = parseFloat(elBetIn.value);
      const minB = Math.max(1e-6, Math.min(0.01, Number(getRgs()?.betConfig?.minBet) || 0.01));
      const norm = Number.isFinite(v) && v >= minB ? Math.round(v * 1e6) / 1e6 : Math.max(minB, Number(getRgs()?.betConfig?.defaultBetLevel) || 1);
      elBetIn.value = String(norm);
      syncEarnReadout(true);
    });
    elTargetIn.addEventListener('input', () => {
      playEarnInputTick(1.10);
      syncEarnReadout(true);
    });
    elTargetIn.addEventListener('blur', () => {
      const v = parseFloat(elTargetIn.value);
      const minB = Math.max(1e-6, Math.min(0.01, Number(getRgs()?.betConfig?.minBet) || 0.01));
      const bet = Math.max(minB, Math.round((parseFloat(elBetIn.value) || 1) * 1e6) / 1e6);
      let norm = Number.isFinite(v) && v > 0 ? Math.round(v * 1e6) / 1e6 : Math.round(bet * 10 * 1e6) / 1e6;
      if (getRgs()?.session?.isLiveRGS && norm / bet >= EARN_RGS_TIERS[0].mult && norm / bet <= EARN_MAX_MULT) {
        const tier = pickNearestEarnTier(norm / bet);
        norm = Math.round(bet * tier.mult * 1e6) / 1e6;
      }
      elTargetIn.value = String(norm);
      syncEarnReadout(true);
    });
    elTriesIn.addEventListener('input', () => {
      playEarnInputTick(1.06);
      syncEarnReadout(false);
    });
    elTriesIn.addEventListener('blur', () => {
      const v = parseFloat(elTriesIn.value);
      const norm = Number.isFinite(v) ? Math.max(1, Math.min(1000, Math.round(v))) : 1;
      elTriesIn.value = String(norm);
      syncEarnReadout(false);
    });

    earnWin.querySelectorAll('[data-bet-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        earnAudio.uiTap(btn.dataset.betAct === 'half' ? 0.92 : 1.12);
        const minB = Math.max(1e-6, Math.min(0.01, Number(getRgs()?.betConfig?.minBet) || 0.01));
        const cur = Math.max(minB, parseFloat(elBetIn.value) || 1);
        const next = btn.dataset.betAct === 'half'
          ? Math.max(minB, Math.round(cur * 0.5 * 1e6) / 1e6)
          : Math.min(Math.max(minB, engine.balance), Math.round(cur * 2 * 1e6) / 1e6);
        elBetIn.value = String(next);
        syncEarnReadout(true);
      });
    });

    earnWin.querySelectorAll('[data-mult-set]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mult = parseFloat(btn.dataset.multSet) || 100;
        earnAudio.uiTap(mult >= 1000 ? 1.22 : mult >= 100 ? 1.08 : 0.96);
        const minB = Math.max(1e-6, Math.min(0.01, Number(getRgs()?.betConfig?.minBet) || 0.01));
        const bet = Math.max(minB, parseFloat(elBetIn.value) || 1);
        const nextTarget = Math.round(bet * mult * 1e6) / 1e6;
        elTargetIn.value = String(nextTarget);
        syncEarnReadout(true);
      });
    });

    earnWin.querySelectorAll('[data-tries-set]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tries = parseInt(btn.dataset.triesSet || '10', 10);
        const triesPitch = tries >= 100 ? 1.18 : tries >= 25 ? 1.10 : tries >= 10 ? 1.02 : 0.94;
        earnAudio.uiTap(triesPitch);
        elTriesIn.value = btn.dataset.triesSet;
        syncEarnReadout(false);
      });
    });

    elStartBtn.addEventListener('click', () => {
      if (earnState.running) {
        earnAudio.primaryClick(true);
        stopEarnRun('stopped');
      } else {
        earnAudio.primaryClick(false);
        const m = getEarnMath();
        if (!m.validMult || m.bet < m.minBetAllowed || engine.balance + 1e-9 < m.bet) {
          syncEarnReadout(false);
          return;
        }
        if (m.attempts > 1 && typeof window.__edConfirmAction === 'function') {
          const es = isEs();
          const soc = isSocial();
          window.__edConfirmAction({
            badge: 'EARN TARGET',
            title: es ? 'Confirmar Secuencia EARN' : 'Confirm EARN Sequence',
            subtitle: soc
              ? 'Review your target play configuration before starting.'
              : (es ? 'Revisa tu configuración de intentos antes de iniciar.' : 'Review your multi-attempt target setup before starting.'),
            accent: 'teal',
            rows: [
              [soc ? 'Play per Attempt' : (es ? 'Monto por Intento' : 'Per Attempt'), fmtMoney(m.bet)],
              [es ? 'Objetivo' : 'Target Win', `${fmtMoney(m.targetWin)} (${fmtMult(m.mult)})`],
              [es ? 'Intentos' : 'Attempts', String(m.attempts)],
              [soc ? 'Max Total Play' : (es ? 'Máximo Total' : 'Max Total'), fmtMoney(m.maxCost)],
            ],
            confirmLabel: es ? 'Confirmar e Iniciar' : 'Confirm & Start',
            onConfirm: () => startEarnRun(),
          });
        } else {
          startEarnRun();
        }
      }
    });

    elBackBtn.addEventListener('click', () => {
      if (earnState.running) return;
      earnAudio.uiTap(0.95);
      earnState.view = 'config';
      earnState.activePathIdx = -1;
      earnState.arrowProgress = 0;
      earnState.lastResult = null;
      earnWin.classList.remove('view-arena');
      elBackBtn.style.display = 'none';
      elPaceBtn.style.display = 'none';
      requestAnimationFrame(() => {
        syncEarnReadout(true);
        ensureIdleCanvasLoop();
      });
    });

    elPaceBtn.addEventListener('click', () => {
      earnState.pace = earnState.pace === 'calm' ? 'flow' : 'calm';
      earnAudio.uiTap(earnState.pace === 'flow' ? 1.18 : 0.94);
      elPaceBtn.textContent = earnState.pace === 'flow' ? 'FLOW' : 'CALM';
      elPaceBtn.setAttribute('aria-pressed', earnState.pace === 'flow' ? 'true' : 'false');
    });

    // Refresh EARN button disabled state when main engine state changes
    if (typeof engine.onStateChange === 'function') {
      engine.onStateChange(() => {
        if (earnState.open && !earnState.running) syncEarnReadout(false);
      });
    }

    // Intercept background game hotkeys while EARN floating window is open
    window.addEventListener('keydown', e => {
      const tag = document.activeElement?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA';

      if (!earnState.open) {
        if (!isReplay && !inInput && !(controls.isModalOpen && controls.isModalOpen()) && (e.key === 'e' || e.key === 'E')) {
          e.preventDefault();
          openEarnWindow();
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeEarnWindow();
        return;
      }

      if (!inInput) {
        // Prevent Space / 1-5 / B / T / R from firing background 3D drop pods while inside EARN window
        if ([' ', '1', '2', '3', '4', '5', 'b', 'B', 't', 'T', 'r', 'R', 'p', 'P'].includes(e.key)) {
          e.stopImmediatePropagation();
          if (e.key === ' ') {
            e.preventDefault();
            if (elStartBtn.disabled) earnAudio.lockedThud();
            else elStartBtn.click();
          }
        }
      }
    }, true);

    window.addEventListener('keydown', e => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (controls.isModalOpen && controls.isModalOpen()) return;
      if (earnState.open) return;

      const k = e.key.toLowerCase();
      if (k === 't') {
        e.preventDefault();
        earnAudio.uiTap(1.12);
        toggleTurbo();
      } else if (k === 'r') {
        if (canPickLaneNow()) {
          e.preventDefault();
          earnAudio.uiTap(1.06);
          triggerRandomDrop();
        }
      } else if (e.key === 'Escape') {
        if (apState.panelOpen) {
          earnAudio.drawerToggle(false);
          toggleAdvancedPanel(false);
        } else if (apState.running) {
          earnAudio.primaryClick(true);
          stopAutoPilot();
        }
      }
    });

    // ------------------------------------------------------------------------
    // 9. Universal Web Click & Tactile Interaction Sound Engine
    //    Covers every button, pill, toggle, input, slider, backdrop & handle
    //    across the entire web UI with smart de-duplication (zero double-fire).
    // ------------------------------------------------------------------------
    if (controls.audio) {
      const nativeAudio = controls.audio;

      // Preserve calm sanctuary ducking even when first-gesture resumeAudioContext()
      // resolves asynchronously into ensureAudioRunning(), or when unmuting inside EARN!
      if (typeof nativeAudio.ensureAudioRunning === 'function') {
        const origEnsureAudioRunning = nativeAudio.ensureAudioRunning.bind(nativeAudio);
        nativeAudio.ensureAudioRunning = function patchedEnsureAudioRunning() {
          origEnsureAudioRunning();
          if (earnState.open) {
            earnAudio.setSanctuaryDuck(true);
          }
        };
      }

      if (typeof nativeAudio.setMuted === 'function') {
        const origSetMuted = nativeAudio.setMuted.bind(nativeAudio);
        nativeAudio.setMuted = function patchedSetMuted(mutedVal) {
          origSetMuted(mutedVal);
          if (!mutedVal && earnState.open) {
            earnAudio.setSanctuaryDuck(true);
          }
        };
      }

      if (typeof nativeAudio.playClick === 'function') {
        nativeAudio.playClick = function upgradedAsmrPlayClick() {
          if (nativeAudio.muted) return;
          if (typeof nativeAudio.initContext === 'function') nativeAudio.initContext();
          if (!earnState.open && !nativeAudio.isBgmPlaying && typeof nativeAudio.startAmbientDrone === 'function') {
            nativeAudio.startAmbientDrone();
          }
          // Yield ONLY if our capture-phase click dispatcher already handled this exact click
          if (earnAudio.wasCaptureClickHandled(42)) return;
          earnAudio.uiTap(1.0);
        };
      }
    }

    // Wake up background ambient drone on main-game UI clicks (never inside calm EARN sanctuary!)
    function wakeNativeAmbientIfNeeded() {
      if (earnState.open) return;
      const na = controls.audio;
      if (!na || na.muted) return;
      if (typeof na.initContext === 'function') na.initContext();
      if (!na.isBgmPlaying && typeof na.startAmbientDrone === 'function') {
        na.startAmbientDrone();
      }
    }

    function resolveElementTarget(evTarget) {
      if (!evTarget) return null;
      const el = evTarget.nodeType === 1 ? evTarget : evTarget.parentElement;
      return el && typeof el.closest === 'function' ? el : null;
    }

    // 9.1 Global Capture Click Dispatcher — Tailored Tactile Sound per Control Role
    document.addEventListener('click', e => {
      const raw = resolveElementTarget(e.target);
      if (!raw) return;

      // A) Global Audio Mute Button (#btn-audio): chime warmly when unmuting!
      const audioBtn = raw.closest('#btn-audio');
      if (audioBtn) {
        const currentlyMuted = !audioBtn.classList.contains('active');
        if (currentlyMuted) {
          earnAudio.markCaptureClick();
          earnAudio.unmuteChime();
          if (earnState.open) {
            setTimeout(() => earnAudio.setSanctuaryDuck(true), 20);
          }
        }
        return;
      }

      // B) Inside EARN trigger or EARN floating window: keep calm sanctuary (NO loud BGM wake)
      //    and let EARN's dedicated ASMR handlers fire unimpeded; also provide lockedThud on disabled start!
      if (raw.closest('#v2-earn-trigger-btn, #v2-earn-window')) {
        const earnStart = raw.closest('#v2-earn-start-btn');
        if (earnStart && earnStart.disabled) {
          earnAudio.markCaptureClick();
          earnAudio.lockedThud();
          return;
        }
        if (
          raw.closest(
            '#v2-earn-trigger-btn, #v2-earn-close-btn, #v2-earn-canvas, #v2-earn-size-btn, #v2-earn-reroll-paths, #v2-earn-start-btn, #v2-earn-back-btn, #v2-earn-pace-btn, [data-bet-act], [data-mult-set], [data-tries-set]'
          )
        ) {
          return;
        }
        const earnOtherBtn = raw.closest('button, [role="button"]');
        if (earnOtherBtn) {
          earnAudio.markCaptureClick();
          if (earnOtherBtn.disabled) earnAudio.lockedThud();
          else earnAudio.uiTap(1.03);
        }
        return;
      }

      wakeNativeAmbientIfNeeded();

      // C) Backdrop dismissals (Bonus modal backdrop / Rules modal overlay outside card)
      if (raw.id === 'bonus-backdrop' || raw.id === 'rules-modal-overlay') {
        earnAudio.markCaptureClick();
        earnAudio.drawerToggle(false);
        return;
      }

      // D) Drawer / Modal Openers & Closers
      const modalClose = raw.closest('#v2-adv-close, #btn-bonus-close, #btn-rules-close, .bonus-close-btn, .rules-close-btn');
      if (modalClose) {
        earnAudio.markCaptureClick();
        earnAudio.drawerToggle(false);
        return;
      }

      const advOpener = raw.closest('#v2-btn-advanced-toggle, .v2-auto-adv-toggle, #v2-auto-hero-wrap, .v2-auto-hero-wrap');
      if (advOpener) {
        earnAudio.markCaptureClick();
        earnAudio.drawerToggle(!apState.panelOpen);
        return;
      }

      const modalOpener = raw.closest('#btn-bonus-buy-trigger, #btn-rules');
      if (modalOpener) {
        earnAudio.markCaptureClick();
        earnAudio.drawerToggle(true);
        return;
      }

      // E) Primary Launch / Cashout / Auto-Pilot / Bonus Buy CTAs
      const primaryBtn = raw.closest(
        '#btn-primary-action, #btn-partial-cashout, #v2-btn-auto-launch, .v2-auto-launch-btn, #v2-adv-btn-run, #btn-buy-super-bonus, #btn-buy-wheel-bonus, #btn-buy-slot-bonus, #btn-replay-action'
      );
      if (primaryBtn) {
        earnAudio.markCaptureClick();
        if (primaryBtn.disabled) {
          earnAudio.lockedThud();
          return;
        }
        const isStopOrCashout =
          primaryBtn.classList.contains('running-mode') ||
          primaryBtn.classList.contains('stop-mode') ||
          (primaryBtn.id === 'btn-primary-action' && engine.state === 'PLAYING' && !engine.isWheelActive && !engine.isSlotActive);
        earnAudio.primaryClick(isStopOrCashout);
        return;
      }

      // F) Quantum Shield Toggle & Checkbox Switches
      const shieldBtn = raw.closest('#btn-shield-toggle');
      if (shieldBtn) {
        earnAudio.markCaptureClick();
        if (engine.state === 'PLAYING' || engine.gameMode === 'super_descent' || shieldBtn.disabled) {
          earnAudio.lockedThud();
        } else {
          earnAudio.toggleSnap(!engine.shieldPurchased);
        }
        return;
      }

      if (raw.closest('.v2-switch') || (raw.tagName === 'INPUT' && raw.type === 'checkbox')) {
        return;
      }

      // G) Seed Randomizer Dice Button
      if (raw.closest('#v2-btn-randomize-seed')) {
        earnAudio.markCaptureClick();
        earnAudio.diceReroll();
        return;
      }

      // H) Pitch-Mapped Steppers, Mines, Intensity, Lanes, Rounds & Strategy Pills
      const minesBtn = raw.closest('[data-mines]');
      if (minesBtn) {
        earnAudio.markCaptureClick();
        if (engine.state === 'PLAYING' || minesBtn.disabled) {
          earnAudio.lockedThud();
        } else {
          const m = Math.max(1, Math.min(4, parseInt(minesBtn.dataset.mines || '1', 10)));
          earnAudio.uiTap(0.92 + (m - 1) * 0.09);
          // Sync Auto-Pilot Cashout multiplier preview right after base mines handler runs
          setTimeout(() => {
            if (apState.panelOpen) syncAutoCard();
          }, 0);
        }
        return;
      }

      const betDown = raw.closest('#btn-min, #btn-half, #btn-bonus-bet-minus');
      if (betDown) {
        earnAudio.markCaptureClick();
        if ((betDown.id !== 'btn-bonus-bet-minus' && engine.state === 'PLAYING') || betDown.disabled) {
          earnAudio.lockedThud();
        } else {
          earnAudio.uiTap(0.90);
        }
        return;
      }

      const betUp = raw.closest('#btn-double, #btn-max, #btn-bonus-bet-plus');
      if (betUp) {
        earnAudio.markCaptureClick();
        if ((betUp.id !== 'btn-bonus-bet-plus' && engine.state === 'PLAYING') || betUp.disabled) {
          earnAudio.lockedThud();
        } else {
          earnAudio.uiTap(1.12);
        }
        return;
      }

      const intBtn = raw.closest('[data-intensity]');
      if (intBtn) {
        earnAudio.markCaptureClick();
        const mode = intBtn.dataset.intensity;
        earnAudio.uiTap(mode === 'QUANTUM' ? 1.22 : mode === 'TURBO' ? 1.08 : 0.95);
        return;
      }

      const laneBtn = raw.closest('[data-lane]');
      if (laneBtn) {
        earnAudio.markCaptureClick();
        const l = parseInt(laneBtn.dataset.lane || '0', 10);
        earnAudio.uiTap(0.92 + l * 0.065);
        return;
      }

      const rndBtn = raw.closest('[data-rounds]');
      if (rndBtn) {
        earnAudio.markCaptureClick();
        const r = rndBtn.dataset.rounds;
        const pMap = { '10': 0.95, '25': 1.02, '50': 1.09, '100': 1.15, INF: 1.22 };
        earnAudio.uiTap(pMap[r] || 1.04);
        return;
      }

      const stratBtn = raw.closest('[data-strat]');
      if (stratBtn) {
        earnAudio.markCaptureClick();
        earnAudio.uiTap(1.04);
        return;
      }

      // I) Catch-all for any other button, link, summary, or role="button" anywhere in the web UI
      const anyClickable = raw.closest('button, [role="button"], a[href], summary, .bonus-chip-pill');
      if (anyClickable) {
        earnAudio.markCaptureClick();
        if (anyClickable.disabled) {
          earnAudio.lockedThud();
        } else {
          earnAudio.uiTap(1.02);
        }
      }
    }, true);

    // 9.2 Checkbox / Switch Change Feedback
    document.addEventListener('change', e => {
      const t = resolveElementTarget(e.target);
      if (t && t.tagName === 'INPUT' && t.type === 'checkbox') {
        earnAudio.toggleSnap(!!t.checked);
      }
    }, true);

    // 9.3 Range Slider Rotary Detents (Apple Watch Crown / Tactile Dial Feel)
    const sliderLastVal = new WeakMap();
    document.addEventListener('input', e => {
      const t = resolveElementTarget(e.target);
      if (t && t.tagName === 'INPUT' && t.type === 'range') {
        const val = parseFloat(t.value);
        if (sliderLastVal.get(t) !== val) {
          sliderLastVal.set(t, val);
          const min = parseFloat(t.min) || 0;
          const max = parseFloat(t.max) || 10;
          const norm = Math.max(0, Math.min(1, (val - min) / Math.max(1, max - min)));
          earnAudio.focusTick(0.86 + norm * 0.36);
        }
      }
    }, true);

    // 9.4 Input Focus Clicks, Window Drag/Resize Tactile Grab & 3D Crate Zero-Latency Clicks
    let activeGrabMoved = false;
    let activeGrabStart = null;

    document.addEventListener('pointerdown', e => {
      const raw = resolveElementTarget(e.target);
      if (!raw) return;

      // Text / Number Input Focus Click
      const inp = raw.closest('input, textarea, select');
      if (inp && inp.type !== 'checkbox' && inp.type !== 'range' && inp.type !== 'button' && inp.type !== 'submit') {
        if (inp.disabled || inp.readOnly) {
          earnAudio.lockedThud();
        } else {
          earnAudio.focusTick(1.12);
        }
        return;
      }

      // Floating EARN Window Header Drag or Edge/Corner Resize Handle Grab
      const grabHandle = raw.closest('#v2-earn-drag-handle, [data-rz]');
      if (grabHandle && !raw.closest('button')) {
        activeGrabMoved = false;
        activeGrabStart = { x: e.clientX, y: e.clientY };
        earnAudio.focusTick(1.06);
        return;
      }

      // 3D Game Canvas Click (instant tactile micro-click when picking a crate or spinning wheel/slot)
      if (raw.id === 'game-canvas') {
        if (
          (engine.state === 'PLAYING' && !gameState.isHitStopActive) ||
          (engine.isWheelActive && !renderer.isWheelSpinning) ||
          (engine.isSlotActive && !renderer.isSlotSpinning)
        ) {
          wakeNativeAmbientIfNeeded();
          earnAudio.focusTick(1.04);
        }
      }
    }, true);

    document.addEventListener('pointermove', e => {
      if (activeGrabStart && !activeGrabMoved) {
        if (Math.hypot(e.clientX - activeGrabStart.x, e.clientY - activeGrabStart.y) > 5) {
          activeGrabMoved = true;
        }
      }
    }, true);

    document.addEventListener('pointerup', () => {
      if (activeGrabStart) {
        if (activeGrabMoved) {
          earnAudio.focusTick(0.88);
        }
        activeGrabStart = null;
        activeGrabMoved = false;
      }
    }, true);

    // Expose debug/QA helpers cleanly on window
    window.__edPhase1 = {
      toggleTurbo,
      triggerRandomDrop,
      startAutoPilot,
      stopAutoPilot,
      openAdvancedPanel: () => toggleAdvancedPanel(true),
      closeAdvancedPanel: () => toggleAdvancedPanel(false),
      openAutoPilotDrawer: () => toggleAdvancedPanel(true),
      closeAutoPilotDrawer: () => toggleAdvancedPanel(false),
      openEarnWindow,
      closeEarnWindow,
      toggleEarnWindow,
      getEarnMath,
      earnAudio,
      earnState,
      apState,
      refreshBuffStrip,
      syncRailButtons: syncAutoCard,
      syncAutoCard,
    };

    syncAutoCard();
    refreshBuffStrip();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
