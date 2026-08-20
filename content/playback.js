/**
 * Playback, Audio Boost, and Mouse Wheel Controller
 */

class PlaybackController {
  constructor() {
    this.audioCtx = null;
    this.gainNode = null;
    this.sourceNode = null;
    this.currentGain = 1.0;
    this.mouseWheelMode = 'volume'; // 'volume', 'speed', 'none'
    this.toastTimer = null;

    this.initWheelListener();
  }

  getVideo() {
    return document.querySelector('video.html5-main-video') || document.querySelector('video');
  }

  // --- Speed Controls ---
  setSpeed(rate) {
    const video = this.getVideo();
    if (!video) return;
    video.playbackRate = Math.max(0.1, Math.min(16.0, rate));
    this.showToast(`⚡ Speed: ${video.playbackRate.toFixed(1)}x`);
  }

  changeSpeed(delta) {
    const video = this.getVideo();
    if (!video) return;
    const newRate = Math.round((video.playbackRate + delta) * 10) / 10;
    this.setSpeed(newRate);
  }

  // --- Audio Booster (Web Audio API) ---
  setupAudioBoost() {
    const video = this.getVideo();
    if (!video || this.gainNode) return;

    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContext();
      this.sourceNode = this.audioCtx.createMediaElementSource(video);
      this.gainNode = this.audioCtx.createGain();

      this.sourceNode.connect(this.gainNode);
      this.gainNode.connect(this.audioCtx.destination);
      this.setAudioBoost(this.currentGain);
    } catch (e) {
      console.warn('[yourVID] Web Audio API init error (cross-origin / already bound):', e);
    }
  }

  setAudioBoost(gainValue) {
    this.currentGain = gainValue;
    if (this.gainNode) {
      this.gainNode.gain.value = gainValue;
    }
    const percent = Math.round(gainValue * 100);
    this.showToast(`🔊 Audio Boost: ${percent}%`);
  }

  // --- Mouse Wheel Listeners ---
  initWheelListener() {
    document.addEventListener('wheel', (e) => {
      const video = this.getVideo();
      if (!video) return;

      const rect = video.getBoundingClientRect();
      const isHoveringVideo = (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      );

      if (!isHoveringVideo) return;

      if (this.mouseWheelMode === 'none') return;
      e.preventDefault();

      const delta = e.deltaY < 0 ? 1 : -1;

      if (this.mouseWheelMode === 'volume') {
        const newVol = Math.max(0, Math.min(1, video.volume + delta * 0.05));
        video.volume = newVol;
        this.showToast(`🔉 Volume: ${Math.round(newVol * 100)}%`);
      } else if (this.mouseWheelMode === 'speed') {
        this.changeSpeed(delta * 0.1);
      }
    }, { passive: false });
  }

  // --- On-Screen Toast Display ---
  showToast(text) {
    let toast = document.querySelector('.yte-hud-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'yte-hud-toast';
      const player = document.querySelector('#movie_player') || document.body;
      player.appendChild(toast);
    }

    toast.textContent = text;
    toast.classList.add('show');

    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 1500);
  }
}

window.ytePlayback = new PlaybackController();
