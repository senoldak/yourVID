/**
 * yourVID - Master In-Player Toolbar
 * Equipped with Loop, Frame advance, Screenshot, Speed, Filters, EQ, Notes, AI Summary, and Zen.
 */

class YourVIDToolbar {
  constructor() {
    this.container = null;
    this.filterMenuOpen = false;
    this.eqMenuOpen = false;
    this._posTimer = null;
  }

  create() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'yte-toolbar-container';
      this._buildHTML();
      this.bindEvents();
    }
    this.inject();
    this._startPositionSync();
  }

  _buildHTML() {
    const btn = (id, tip, svgInner) =>
      `<button class="yte-btn" id="${id}" data-tooltip="${tip}">` +
      `<svg viewBox="0 0 24 24">${svgInner}</svg></button>`;

    this.container.innerHTML =
      // Loop
      btn("yte-btn-loop", "A-B Loop",
        "<path d=\"M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z\"/>") +

      // Frame Steps
      btn("yte-btn-frame-back", "1 Frame Backward (,)",
        "<path d=\"M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z\"/>") +
      btn("yte-btn-frame-fwd", "1 Frame Forward (.)",
        "<path d=\"M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z\"/>") +

      // Screenshot & Copy
      btn("yte-btn-shot", "Take Screenshot",
        "<circle cx=\"12\" cy=\"12\" r=\"3.2\"/><path d=\"M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z\"/>") +
      btn("yte-btn-shot-clip", "Copy Frame to Clipboard",
        "<path d=\"M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z\"/>") +

      // Speed
      btn("yte-btn-speed", "Speed: 1.0x",
        "<path d=\"M20.38 8.57l-1.23 1.85a8 8 0 0 1-.22 7.58H5.07A8 8 0 0 1 15.58 6.85l1.85-1.23A10 10 0 0 0 3.35 19a2 2 0 0 0 1.72 1h13.85a2 2 0 0 0 1.74-1 10 10 0 0 0-.28-10.43zM10.59 15.41a2 2 0 0 0 2.83 0l5.66-8.49-8.49 5.66a2 2 0 0 0 0 2.83z\"/>") +

      // Video Notes
      btn("yte-btn-notes", "Timestamped Notes (Alt+N)",
        "<path d=\"M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z\"/>") +

      // AI Summary
      btn("yte-btn-ai", "🤖 AI Video Summary & Transcript",
        "<path d=\"M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z\"/>") +

      // Video Filters
      "<div style=\"position:relative\">" +
        btn("yte-btn-filters", "Video Filters",
          "<path d=\"M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z\"/>") +
        "<div class=\"yte-dropdown-menu\" id=\"yte-filter-dropdown\" style=\"display:none\">" +
          "<div class=\"yte-slider-row\"><label>Brightness</label><input type=\"range\" id=\"yte-slider-bright\" min=\"50\" max=\"200\" value=\"100\"><span id=\"yte-val-bright\">100%</span></div>" +
          "<div class=\"yte-slider-row\"><label>Contrast</label><input type=\"range\" id=\"yte-slider-contrast\" min=\"50\" max=\"200\" value=\"100\"><span id=\"yte-val-contrast\">100%</span></div>" +
          "<div class=\"yte-slider-row\"><label>Saturation</label><input type=\"range\" id=\"yte-slider-sat\" min=\"0\" max=\"250\" value=\"100\"><span id=\"yte-val-sat\">100%</span></div>" +
          "<div style=\"display:flex;gap:4px;margin-top:4px\">" +
            "<button class=\"yte-btn\" id=\"yte-btn-night\" style=\"flex:1;font-size:11px\">🌙 Night Mode</button>" +
            "<button class=\"yte-btn\" id=\"yte-btn-reset-filters\" style=\"font-size:11px\">Reset</button>" +
          "</div>" +
        "</div>" +
      "</div>" +

      // EQ Studio
      "<div style=\"position:relative\">" +
        btn("yte-btn-eq", "Audio Equalizer & Presets",
          "<path d=\"M12 3v9.28c-.47-.17-.97-.28-1.5-.28C8.01 12 6 14.01 6 16.5S8.01 21 10.5 21c2.31 0 4.2-1.75 4.45-4H15V6h4V3h-7z\"/>") +
        "<div class=\"yte-dropdown-menu\" id=\"yte-eq-dropdown\" style=\"display:none;min-width:180px\">" +
          "<div style=\"font-weight:600;font-size:12px;margin-bottom:4px\">EQ Presets</div>" +
          "<button class=\"yte-btn\" id=\"yte-eq-flat\" style=\"justify-content:flex-start\">Flat (Standard)</button>" +
          "<button class=\"yte-btn\" id=\"yte-eq-bass\" style=\"justify-content:flex-start\">Bass Boost</button>" +
          "<button class=\"yte-btn\" id=\"yte-eq-vocal\" style=\"justify-content:flex-start\">Vocal Enhancer</button>" +
          "<button class=\"yte-btn\" id=\"yte-eq-podcast\" style=\"justify-content:flex-start\">Podcast Mode</button>" +
        "</div>" +
      "</div>" +

      // Audio Boost
      btn("yte-btn-boost", "Audio Booster (600%)",
        "<path d=\"M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z\"/>") +

      // Zen Mode
      btn("yte-btn-zen", "Zen / Focus Mode",
        "<path d=\"M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.4z\"/>") +

      // PiP
      btn("yte-btn-pip", "Picture-in-Picture (PiP)",
        "<path d=\"M19 7h-8v6h8V7zm2-4H3c-1.1 0-2 .9-2 2v14c0 1.1.9 1.99 2 1.99h18c1.1 0 2-.89 2-1.99V5c0-1.1-.9-2-2-2zm0 16.01H3V4.99h18v14.02z\"/>");
  }

  inject() {
    if (!document.body.contains(this.container)) {
      document.body.appendChild(this.container);
    }
    this._syncPosition();
  }

  _syncPosition() {
    const player =
      document.querySelector('#movie_player') ||
      document.querySelector('#player-container') ||
      document.querySelector('ytd-player');
    if (!player) return;
    const rect = player.getBoundingClientRect();
    if (rect.width === 0) return;
    Object.assign(this.container.style, {
      position: 'fixed',
      top: (rect.bottom + 8) + 'px',
      left: rect.left + 'px',
      width: rect.width + 'px',
      zIndex: '9998'
    });
  }

  _startPositionSync() {
    const sync = () => this._syncPosition();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    clearInterval(this._posTimer);
    this._posTimer = setInterval(sync, 800);
  }

  bindEvents() {
    // Loop
    const btnLoop = this.container.querySelector('#yte-btn-loop');
    btnLoop.addEventListener('click', () => {
      const active = window.yteCapture.toggleLoop();
      btnLoop.classList.toggle('active', active);
    });

    // Frame steps
    this.container.querySelector('#yte-btn-frame-back').addEventListener('click', () => {
      if (window.ytePlayerEnhancements) window.ytePlayerEnhancements.stepFrame(-1);
    });
    this.container.querySelector('#yte-btn-frame-fwd').addEventListener('click', () => {
      if (window.ytePlayerEnhancements) window.ytePlayerEnhancements.stepFrame(1);
    });

    // Screenshot & Copy
    this.container.querySelector('#yte-btn-shot').addEventListener('click', () => {
      window.yteCapture.takeScreenshot(false, false);
    });
    this.container.querySelector('#yte-btn-shot-clip').addEventListener('click', () => {
      window.yteCapture.takeScreenshot(false, true);
    });

    // Notes
    const btnNotes = this.container.querySelector('#yte-btn-notes');
    btnNotes.addEventListener('click', () => {
      const active = window.yteNotes.togglePanel();
      btnNotes.classList.toggle('active', active);
    });

    // AI Summary
    const btnAI = this.container.querySelector('#yte-btn-ai');
    btnAI.addEventListener('click', () => {
      window.yteAI.open();
    });

    // Speed
    const btnSpeed = this.container.querySelector('#yte-btn-speed');
    const speeds = [1.0, 1.25, 1.5, 1.75, 2.0, 0.75];
    let speedIdx = 0;
    btnSpeed.addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % speeds.length;
      const s = speeds[speedIdx];
      window.ytePlayback.setSpeed(s);
      btnSpeed.dataset.tooltip = 'Speed: ' + s + 'x';
      btnSpeed.classList.toggle('active', s !== 1.0);
    });

    // Filters
    const btnFilters = this.container.querySelector('#yte-btn-filters');
    const filterDrop = this.container.querySelector('#yte-filter-dropdown');
    btnFilters.addEventListener('click', (e) => {
      e.stopPropagation();
      this.filterMenuOpen = !this.filterMenuOpen;
      filterDrop.style.display = this.filterMenuOpen ? 'flex' : 'none';
    });

    // EQ Dropdown
    const btnEq = this.container.querySelector('#yte-btn-eq');
    const eqDrop = this.container.querySelector('#yte-eq-dropdown');
    btnEq.addEventListener('click', (e) => {
      e.stopPropagation();
      this.eqMenuOpen = !this.eqMenuOpen;
      eqDrop.style.display = this.eqMenuOpen ? 'flex' : 'none';
    });

    document.addEventListener('click', () => {
      if (this.filterMenuOpen) { this.filterMenuOpen = false; filterDrop.style.display = 'none'; }
      if (this.eqMenuOpen) { this.eqMenuOpen = false; eqDrop.style.display = 'none'; }
    });
    filterDrop.addEventListener('click', (e) => e.stopPropagation());
    eqDrop.addEventListener('click', (e) => e.stopPropagation());

    // EQ Presets
    this.container.querySelector('#yte-eq-flat').addEventListener('click', () => window.yteAudioStudio?.applyPreset('flat'));
    this.container.querySelector('#yte-eq-bass').addEventListener('click', () => window.yteAudioStudio?.applyPreset('bassBoost'));
    this.container.querySelector('#yte-eq-vocal').addEventListener('click', () => window.yteAudioStudio?.applyPreset('vocal'));
    this.container.querySelector('#yte-eq-podcast').addEventListener('click', () => window.yteAudioStudio?.applyPreset('podcast'));

    // Filter Sliders
    const sb = this.container.querySelector('#yte-slider-bright');
    const vb = this.container.querySelector('#yte-val-bright');
    sb.addEventListener('input', (e) => { vb.textContent = e.target.value + '%'; window.yteFilters.setFilter('brightness', e.target.value); });

    const sc = this.container.querySelector('#yte-slider-contrast');
    const vc = this.container.querySelector('#yte-val-contrast');
    sc.addEventListener('input', (e) => { vc.textContent = e.target.value + '%'; window.yteFilters.setFilter('contrast', e.target.value); });

    const ss = this.container.querySelector('#yte-slider-sat');
    const vs = this.container.querySelector('#yte-val-sat');
    ss.addEventListener('input', (e) => { vs.textContent = e.target.value + '%'; window.yteFilters.setFilter('saturate', e.target.value); });

    const btnNight = this.container.querySelector('#yte-btn-night');
    let nightActive = false;
    btnNight.addEventListener('click', () => {
      nightActive = !nightActive;
      btnNight.classList.toggle('active', nightActive);
      window.yteFilters.setFilter('nightMode', nightActive);
    });

    const btnReset = this.container.querySelector('#yte-btn-reset-filters');
    btnReset.addEventListener('click', () => {
      sb.value = 100; vb.textContent = '100%';
      sc.value = 100; vc.textContent = '100%';
      ss.value = 100; vs.textContent = '100%';
      nightActive = false; btnNight.classList.remove('active');
      window.yteFilters.resetFilters();
    });

    // Boost
    const btnBoost = this.container.querySelector('#yte-btn-boost');
    const boosts = [1.0, 1.5, 2.0, 3.0, 4.0, 6.0];
    let boostIdx = 0;
    btnBoost.addEventListener('click', () => {
      window.ytePlayback.setupAudioBoost();
      boostIdx = (boostIdx + 1) % boosts.length;
      const bv = boosts[boostIdx];
      window.ytePlayback.setAudioBoost(bv);
      btnBoost.dataset.tooltip = 'Audio: x' + bv;
      btnBoost.classList.toggle('active', bv > 1.0);
    });

    // Zen Mode
    const btnZen = this.container.querySelector('#yte-btn-zen');
    btnZen.addEventListener('click', () => {
      const active = window.yteZenMode.toggleZen();
      btnZen.classList.toggle('active', active);
    });

    // PiP
    const btnPip = this.container.querySelector('#yte-btn-pip');
    btnPip.addEventListener('click', async () => {
      const video = document.querySelector('video.html5-main-video') || document.querySelector('video');
      if (!video) return;
      try {
        if (document.pictureInPictureElement) { await document.exitPictureInPicture(); }
        else { await video.requestPictureInPicture(); }
      } catch (err) { console.warn('[yourVID] PiP Error:', err); }
    });
  }

  destroy() {
    clearInterval(this._posTimer);
    if (this.container) this.container.remove();
    this.container = null;
  }
}

window.yteToolbar = new YourVIDToolbar();